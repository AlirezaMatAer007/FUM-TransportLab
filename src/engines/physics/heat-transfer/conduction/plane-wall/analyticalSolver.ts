import type { Diagnostic } from '../../../../core/types/diagnostics';
import type { SolveOutcome } from '../../../../core/types/solver';
import type { Kelvin, Meter, KelvinPerMeter, WattPerSquareMeter } from '../../../../core/types/units';
import {
  describePlaneWallAssumptions,
  type PlaneWall1DSteadyProblem,
  type PlaneWallBoundaryCondition,
} from './problem';
import type {
  PlaneWallAnalyticalSolution,
  PlaneWallBoundaryResidual,
  PlaneWallExtremum,
  PlaneWallSurfaceState,
} from './result';
import { validatePlaneWallProblem } from './validation';

interface LinearEquation {
  /** Coefficient of B = C1·L (both unknowns B and C2 have units K). */
  readonly b: number;
  /** Coefficient of C2. */
  readonly c2: number;
  readonly rhs: number;
}

/**
 * Maximum accepted 2-norm condition number for the row-normalized 2×2
 * coefficient matrix. 1/sqrt(machine epsilon) is a scale-free limit
 * (~6.7e7 for IEEE-754 binary64); systems beyond it lose roughly half or
 * more of the available significant digits and are not trusted.
 */
const MAX_COEFFICIENT_CONDITION = 1 / Math.sqrt(Number.EPSILON);

/**
 * A negative minimum within this round-off allowance is retained unchanged
 * and reported with a warning. The allowance is 64 eps times the largest
 * sum of absolute polynomial-term magnitudes at the endpoints and any
 * interior stationary point, capped at 1e-9 K. There is deliberately no
 * minimum reference scale: a zero profile has zero allowance, and tiny
 * profiles receive a proportionally tiny allowance. No temperature is
 * clamped or otherwise modified.
 */
const ABSOLUTE_ZERO_ROUNDOFF_ULPS = 64;
const ABSOLUTE_ZERO_MAX_TOLERANCE_K = 1e-9;

function failure(code: string, message: string): Diagnostic {
  return {
    code,
    category: 'numerical-warning',
    severity: 'error',
    message,
  };
}

function equationForBoundary(
  boundary: PlaneWallBoundaryCondition,
  side: 'left' | 'right',
  length: number,
  conductivity: number,
  quadraticScaled: number,
): LinearEquation {
  const conductivityPerLength = conductivity / length;
  switch (boundary.kind) {
    case 'temperature':
      return side === 'left'
        ? { b: 0, c2: 1, rhs: boundary.surfaceTemperature }
        : {
            b: 1,
            c2: 1,
            rhs: boundary.surfaceTemperature - quadraticScaled,
          };

    case 'heat-flux':
      return side === 'left'
        ? { b: -conductivityPerLength, c2: 0, rhs: boundary.heatFluxIntoWall }
        : {
            b: conductivityPerLength,
            c2: 0,
            rhs: boundary.heatFluxIntoWall
              - 2 * conductivityPerLength * quadraticScaled,
          };

    case 'convection':
      return side === 'left'
        ? {
            b: -conductivityPerLength,
            c2: boundary.convectionCoefficient,
            rhs: boundary.convectionCoefficient * boundary.fluidTemperature,
          }
        : {
            b: conductivityPerLength + boundary.convectionCoefficient,
            c2: boundary.convectionCoefficient,
            rhs: boundary.convectionCoefficient * boundary.fluidTemperature
              - boundary.convectionCoefficient * quadraticScaled
              - 2 * conductivityPerLength * quadraticScaled,
          };
  }
}

/**
 * Solves for B=C1·L and C2. Both unknowns have units K, so the two columns
 * are dimensionally compatible. Each equation row is normalized by its
 * Euclidean coefficient norm; singularity is then assessed from the
 * dimensionless angle/condition number of the normalized rows, not from a
 * determinant threshold tied to metres or any other physical unit.
 */
function solveCoefficients(
  left: LinearEquation,
  right: LinearEquation,
): { readonly b: number; readonly c2: number } | null {
  const leftScale = Math.hypot(left.b, left.c2);
  const rightScale = Math.hypot(right.b, right.c2);
  if (
    !Number.isFinite(leftScale) || !Number.isFinite(rightScale)
    || leftScale === 0 || rightScale === 0
  ) return null;

  const a = left.b / leftScale;
  const b = left.c2 / leftScale;
  const r1 = left.rhs / leftScale;
  const c = right.b / rightScale;
  const d = right.c2 / rightScale;
  const r2 = right.rhs / rightScale;

  const dot = Math.max(-1, Math.min(1, a * c + b * d));
  const absDot = Math.abs(dot);
  const denominator = 1 - absDot;
  const condition = denominator <= 0
    ? Number.POSITIVE_INFINITY
    : Math.sqrt((1 + absDot) / denominator);
  if (!Number.isFinite(condition) || condition > MAX_COEFFICIENT_CONDITION) {
    return null;
  }

  const determinant = a * d - b * c;
  if (!Number.isFinite(determinant) || determinant === 0) return null;

  const scaledB = (r1 * d - b * r2) / determinant;
  const c2 = (a * r2 - r1 * c) / determinant;
  return Number.isFinite(scaledB) && Number.isFinite(c2)
    ? { b: scaledB, c2 }
    : null;
}

function profileTemperature(
  quadratic: number,
  linear: number,
  constant: number,
  x: number,
): number {
  return (quadratic * x + linear) * x + constant;
}

function relativeResidual(
  residual: number,
  actual: number,
  expected: number,
): number {
  const scale = Math.max(Math.abs(actual), Math.abs(expected));

  if (scale === 0) {
    return 0;
  }

  if (!Number.isFinite(scale) || !Number.isFinite(residual)) {
    return Number.NaN;
  }

  // Normalize before subtraction to avoid overflow in actual - expected.
  return Math.abs(actual / scale - expected / scale);
}

function boundaryFluxIntoWall(
  boundary: PlaneWallBoundaryCondition,
  temperature: number,
  profileFluxIntoWall: number,
): number {
  switch (boundary.kind) {
    case 'temperature':
      return profileFluxIntoWall;
    case 'heat-flux':
      return boundary.heatFluxIntoWall;
    case 'convection':
      return boundary.convectionCoefficient * (boundary.fluidTemperature - temperature);
  }
}

function boundaryResidual(
  boundary: PlaneWallBoundaryCondition,
  temperature: number,
  profileFluxIntoWall: number,
): PlaneWallBoundaryResidual {
  switch (boundary.kind) {
    case 'temperature': {
      const residual = temperature - boundary.surfaceTemperature;
      return {
        quantity: 'temperature',
        residual,
        relativeResidual: relativeResidual(
          residual, temperature, boundary.surfaceTemperature,
        ),
      };
    }
    case 'heat-flux': {
      const residual = profileFluxIntoWall - boundary.heatFluxIntoWall;
      return {
        quantity: 'heat-flux',
        residual,
        relativeResidual: relativeResidual(
          residual, profileFluxIntoWall, boundary.heatFluxIntoWall,
        ),
      };
    }
    case 'convection': {
      const impliedFlux = boundary.convectionCoefficient
        * (boundary.fluidTemperature - temperature);
      const residual = profileFluxIntoWall - impliedFlux;
      return {
        quantity: 'heat-flux',
        residual,
        relativeResidual: relativeResidual(residual, profileFluxIntoWall, impliedFlux),
      };
    }
  }
}

function surfaceState(
  position: Meter,
  temperature: Kelvin,
  heatFluxInX: WattPerSquareMeter,
  area: number,
  isLeft: boolean,
): PlaneWallSurfaceState {
  const heatFluxIntoWall = isLeft ? heatFluxInX : -heatFluxInX;
  return {
    position,
    temperature,
    heatFluxInX,
    heatFluxIntoWall,
    heatRateInX: heatFluxInX * area,
    heatRateIntoWall: heatFluxIntoWall * area,
  };
}

function findExtrema(
  quadratic: number,
  linear: number,
  constant: number,
  length: number,
): { readonly maximum: PlaneWallExtremum; readonly minimum: PlaneWallExtremum } {
  const candidates: PlaneWallExtremum[] = [
    { position: 0, temperature: profileTemperature(quadratic, linear, constant, 0) },
    {
      position: length,
      temperature: profileTemperature(quadratic, linear, constant, length),
    },
  ];

  if (quadratic !== 0) {
    const vertex = -linear / (2 * quadratic);
    if (Number.isFinite(vertex) && vertex >= 0 && vertex <= length) {
      candidates.push({
        position: vertex,
        temperature: profileTemperature(quadratic, linear, constant, vertex),
      });
    }
  }

  // Endpoints are inserted in ascending x. Strict comparisons preserve the
  // smallest position when two candidates have exactly equal temperatures.
  let minimum = candidates[0]!;
  let maximum = candidates[0]!;
  for (const candidate of candidates.slice(1)) {
    const minimumTieTolerance = 64 * Number.EPSILON
      * Math.max(Math.abs(candidate.temperature), Math.abs(minimum.temperature));
    const maximumTieTolerance = 64 * Number.EPSILON
      * Math.max(Math.abs(candidate.temperature), Math.abs(maximum.temperature));

    if (
      candidate.temperature < minimum.temperature - minimumTieTolerance
      || (
        Math.abs(candidate.temperature - minimum.temperature) <= minimumTieTolerance
        && candidate.position < minimum.position
      )
    ) minimum = candidate;

    if (
      candidate.temperature > maximum.temperature + maximumTieTolerance
      || (
        Math.abs(candidate.temperature - maximum.temperature) <= maximumTieTolerance
        && candidate.position < maximum.position
      )
    ) maximum = candidate;
  }
  return { minimum, maximum };
}

/**
 * Computes the exact constant-k, uniform-generation plane-wall profile.
 * The physics engine remains independent of React, the DOM and rendering.
 */
export function solvePlaneWallAnalytically(
  problem: PlaneWall1DSteadyProblem,
): SolveOutcome<PlaneWallAnalyticalSolution> {
  const validation = validatePlaneWallProblem(problem);
  if (validation.status !== 'solved') {
    return validation;
  }

  const length = problem.geometry.thickness;
  const area = problem.geometry.crossSectionalArea;
  const conductivity = problem.conductivity.k;
  const generation = validation.result.generationRate;
  const quadratic = -generation / (2 * conductivity);

  if (!Number.isFinite(quadratic)) {
    return {
      status: 'failed',
      diagnostics: [failure(
        'ANALYTICAL_COEFFICIENT_NONFINITE',
        'The quadratic temperature coefficient is not finite for the supplied physical scales.',
      )],
    };
  }

  // Dimensionless coordinate xi=x/L gives T=Q·xi²+B·xi+C2,
  // where Q=a·L² and B=C1·L. This keeps both unknown coefficients in kelvin.
  const quadraticScaled = quadratic * length * length;
  if (!Number.isFinite(quadraticScaled)) {
    return {
      status: 'failed',
      diagnostics: [failure(
        'ANALYTICAL_COEFFICIENT_NONFINITE',
        'The dimensionless quadratic temperature coefficient is not finite.',
      )],
    };
  }

  const leftEquation = equationForBoundary(
    problem.boundaries.left, 'left', length, conductivity, quadraticScaled,
  );
  const rightEquation = equationForBoundary(
    problem.boundaries.right, 'right', length, conductivity, quadraticScaled,
  );
  const coefficients = solveCoefficients(leftEquation, rightEquation);

  if (!coefficients) {
    return {
      status: 'failed',
      diagnostics: [failure(
        'ANALYTICAL_LINEAR_SYSTEM_SINGULAR',
        'The boundary equations could not be solved reliably in floating-point arithmetic.',
      )],
    };
  }

  const c1 = coefficients.b / length;
  const c2 = coefficients.c2;
  if (!Number.isFinite(c1)) {
    return {
      status: 'failed',
      diagnostics: [failure(
        'ANALYTICAL_COEFFICIENT_NONFINITE',
        'The dimensional linear temperature coefficient is not finite.',
      )],
    };
  }
  const leftTemperature = profileTemperature(quadratic, c1, c2, 0);
  const rightTemperature = profileTemperature(quadratic, c1, c2, length);
  const leftFluxInX = -conductivity * c1;
  const rightFluxInX = -conductivity * (2 * quadratic * length + c1);
  const leftFluxIntoWallFromProfile = leftFluxInX;
  const rightFluxIntoWallFromProfile = -rightFluxInX;

  const leftBoundaryFlux = boundaryFluxIntoWall(
    problem.boundaries.left, leftTemperature, leftFluxIntoWallFromProfile,
  );
  const rightBoundaryFlux = boundaryFluxIntoWall(
    problem.boundaries.right, rightTemperature, rightFluxIntoWallFromProfile,
  );

  const leftResidual = boundaryResidual(
    problem.boundaries.left, leftTemperature, leftFluxIntoWallFromProfile,
  );
  const rightResidual = boundaryResidual(
    problem.boundaries.right, rightTemperature, rightFluxIntoWallFromProfile,
  );

  const leftRate = leftBoundaryFlux * area;
const rightRate = rightBoundaryFlux * area;
const generationRate = generation * area * length;

const energyResidual = leftRate + rightRate + generationRate;

// Scale the terms before summation to avoid overflow in the
// denominator of the relative energy residual.
const energyScale = Math.max(
  Math.abs(leftRate),
  Math.abs(rightRate),
  Math.abs(generationRate),
);

const energyRelativeResidual = energyScale === 0
  ? 0
  : Math.abs(
      leftRate / energyScale
      + rightRate / energyScale
      + generationRate / energyScale,
    ) / (
      Math.abs(leftRate / energyScale)
      + Math.abs(rightRate / energyScale)
      + Math.abs(generationRate / energyScale)
    );

  const extrema = findExtrema(quadratic, c1, c2, length);
  const values = [
  quadratic,
  c1,
  c2,
  leftTemperature,
  rightTemperature,
  leftFluxInX,
  rightFluxInX,
  leftBoundaryFlux,
  rightBoundaryFlux,
  leftRate,
  rightRate,
  generationRate,
  energyResidual,
  energyRelativeResidual,
  leftResidual.residual,
  leftResidual.relativeResidual,
  rightResidual.residual,
  rightResidual.relativeResidual,
  extrema.minimum.temperature,
  extrema.maximum.temperature,
];
  if (!values.every(Number.isFinite)) {
    return {
      status: 'failed',
      diagnostics: [failure(
        'ANALYTICAL_RESULT_NONFINITE',
        'The analytical solution produced a non-finite physical result.',
      )],
    };
  }

  const warnings: Diagnostic[] = [];

  // Bound round-off using the actual terms evaluated by the polynomial,
  // expressed in xi=x/L. Include both endpoints and the stationary point
  // (when present), so cancellation at an interior extremum is represented.
  const profileEvaluationPositions = [0, length];
  if (quadraticScaled !== 0) {
    const stationaryPosition = -c1 / (2 * quadratic);
    if (
      Number.isFinite(stationaryPosition)
      && stationaryPosition >= 0
      && stationaryPosition <= length
    ) {
      profileEvaluationPositions.push(stationaryPosition);
    }
  }

  const scaledLinear = c1 * length;
  let profileScale = 0;
  for (const position of profileEvaluationPositions) {
    const xi = position / length;
    const evaluationScale =
      Math.abs(quadraticScaled) * xi * xi
      + Math.abs(scaledLinear) * xi
      + Math.abs(c2);
    profileScale = Math.max(profileScale, evaluationScale);
  }

  // If every polynomial term is exactly zero, profileScale and the
  // round-off allowance are both exactly zero.
  const absoluteZeroTolerance = Math.min(
    ABSOLUTE_ZERO_MAX_TOLERANCE_K,
    ABSOLUTE_ZERO_ROUNDOFF_ULPS * Number.EPSILON * profileScale,
  );

  if (extrema.minimum.temperature < -absoluteZeroTolerance) {
    return {
      status: 'rejected',
      diagnostics: [{
        code: 'TEMPERATURE_PROFILE_BELOW_ABSOLUTE_ZERO',
        category: 'model-validity-warning',
        severity: 'error',
        message:
          `The calculated temperature profile reaches ${extrema.minimum.temperature} K ` +
          `at x=${extrema.minimum.position} m, below absolute zero. ` +
          'The mathematical profile is not a physically admissible solution.',
        field: 'temperatureProfile.minimum',
        params: {
          minimumTemperatureK: extrema.minimum.temperature,
          positionM: extrema.minimum.position,
          admissibilityToleranceK: absoluteZeroTolerance,
        },
      }],
    };
  }

  if (extrema.minimum.temperature < 0) {
    warnings.push({
      code: 'TEMPERATURE_MINIMUM_WITHIN_ABSOLUTE_ZERO_ROUNDOFF',
      category: 'numerical-warning',
      severity: 'warning',
      message:
        `The computed minimum temperature (${extrema.minimum.temperature} K) is ` +
        `slightly below 0 K but within the ${absoluteZeroTolerance} K round-off ` +
        'allowance. The unmodified analytical profile is retained.',
      field: 'temperatureProfile.minimum',
      params: {
        minimumTemperatureK: extrema.minimum.temperature,
        positionM: extrema.minimum.position,
        admissibilityToleranceK: absoluteZeroTolerance,
      },
    });
  }

  const roundoffThreshold = 256 * Number.EPSILON;
  if (
    leftResidual.relativeResidual > roundoffThreshold
    || rightResidual.relativeResidual > roundoffThreshold
  ) {
    warnings.push({
      code: 'BOUNDARY_RESIDUAL_ABOVE_ROUNDOFF',
      category: 'numerical-warning',
      severity: 'warning',
      message: 'One or more boundary-condition residuals exceed the floating-point round-off threshold.',
    });
  }
  if (energyRelativeResidual > roundoffThreshold) {
    warnings.push({
      code: 'ENERGY_BALANCE_RESIDUAL_ABOVE_ROUNDOFF',
      category: 'numerical-warning',
      severity: 'warning',
      message: 'The global energy-balance residual exceeds the floating-point round-off threshold.',
    });
  }

  const result: PlaneWallAnalyticalSolution = {
    method: 'analytical',
    thickness: length,
    crossSectionalArea: area,
    thermalConductivity: conductivity,
    volumetricGenerationRate: generation,
    coefficients: {
      quadraticCoefficient: quadratic,
      linearCoefficient: c1,
      constant: c2,
    },
    leftSurface: surfaceState(
      0, leftTemperature, leftFluxInX, area, true,
    ),
    rightSurface: surfaceState(
      length, rightTemperature, rightFluxInX, area, false,
    ),
    extrema,
    energyBalance: {
      leftHeatRateIntoWall: leftRate,
      rightHeatRateIntoWall: rightRate,
      heatGenerationRate: generationRate,
      residual: energyResidual,
      relativeResidual: energyRelativeResidual,
    },
    boundaryResiduals: {
      left: leftResidual,
      right: rightResidual,
    },
    assumptions: describePlaneWallAssumptions(problem),
  };

  return { status: 'solved', result, diagnostics: warnings };
}

/** Returns null when x is non-finite or outside the physical wall. */
export function evaluatePlaneWallTemperature(
  solution: PlaneWallAnalyticalSolution,
  x: Meter,
): Kelvin | null {
  if (!Number.isFinite(x) || x < 0 || x > solution.thickness) return null;
  const { quadraticCoefficient: a, linearCoefficient: b, constant: c } =
    solution.coefficients;
  return (a * x + b) * x + c;
}

/** Returns null when x is outside 0 ≤ x ≤ L. */
export function evaluatePlaneWallTemperatureGradient(
  solution: PlaneWallAnalyticalSolution,
  x: Meter,
): KelvinPerMeter | null {
  if (!Number.isFinite(x) || x < 0 || x > solution.thickness) return null;
  const { quadraticCoefficient: a, linearCoefficient: b } = solution.coefficients;
  return 2 * a * x + b;
}

/** Fourier heat flux in the positive x direction; null for an invalid x. */
export function evaluatePlaneWallHeatFlux(
  solution: PlaneWallAnalyticalSolution,
  x: Meter,
): WattPerSquareMeter | null {
  const gradient = evaluatePlaneWallTemperatureGradient(solution, x);
  return gradient === null ? null : -solution.thermalConductivity * gradient;
}
