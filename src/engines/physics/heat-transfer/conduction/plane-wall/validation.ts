import type { Diagnostic } from '../../../../core/types/diagnostics';
import type { SolveOutcome } from '../../../../core/types/solver';
import {
  PLANE_WALL_1D_STEADY_MODEL_ID,
  type PlaneWall1DSteadyProblem,
  type PlaneWallBoundaryCondition,
} from './problem';

/**
 * Compatibility tolerance for prescribed fluxes:
 * 64 machine epsilons times the sum of magnitudes of the terms being balanced.
 * This is a round-off allowance, not a physical engineering tolerance.
 */
export const ENERGY_COMPATIBILITY_ULPS = 64;

export interface PlaneWallValidation {
  readonly generationRate: number;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function diagnostic(
  code: string,
  category: Diagnostic['category'],
  message: string,
  field?: string,
  params?: Readonly<Record<string, number | string>>,
): Diagnostic {
  return {
    code,
    category,
    severity: 'error',
    message,
    ...(field === undefined ? {} : { field }),
    ...(params === undefined ? {} : { params }),
  };
}

function finiteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function validateBoundary(
  value: unknown,
  side: 'left' | 'right',
  diagnostics: Diagnostic[],
): value is PlaneWallBoundaryCondition {
  const field = `boundaries.${side}`;
  if (!isRecord(value) || typeof value.kind !== 'string') {
    diagnostics.push(diagnostic(
      'BOUNDARY_INVALID_STRUCTURE', 'invalid-input',
      `The ${side} boundary condition must be an object with a supported kind.`,
      field,
    ));
    return false;
  }

  switch (value.kind) {
    case 'temperature':
      if (!finiteNumber(value.surfaceTemperature)) {
        diagnostics.push(diagnostic(
          'BOUNDARY_TEMPERATURE_NOT_FINITE', 'invalid-input',
          `The ${side} prescribed surface temperature must be finite.`,
          `${field}.surfaceTemperature`,
        ));
      } else if (value.surfaceTemperature <= 0) {
        diagnostics.push(diagnostic(
          'BOUNDARY_TEMPERATURE_NOT_ABSOLUTE', 'invalid-input',
          `The ${side} prescribed surface temperature must be greater than 0 K.`,
          `${field}.surfaceTemperature`,
          { value: value.surfaceTemperature },
        ));
      }
      return finiteNumber(value.surfaceTemperature) && value.surfaceTemperature > 0;

    case 'heat-flux':
      if (!finiteNumber(value.heatFluxIntoWall)) {
        diagnostics.push(diagnostic(
          'BOUNDARY_HEAT_FLUX_NOT_FINITE', 'invalid-input',
          `The ${side} prescribed inward heat flux must be finite.`,
          `${field}.heatFluxIntoWall`,
        ));
        return false;
      }
      return true;

    case 'convection': {
      let valid = true;
      if (!finiteNumber(value.convectionCoefficient) || value.convectionCoefficient <= 0) {
        diagnostics.push(diagnostic(
          'CONVECTION_COEFFICIENT_NOT_POSITIVE', 'invalid-input',
          `The ${side} convection coefficient must be finite and strictly positive.`,
          `${field}.convectionCoefficient`,
        ));
        valid = false;
      }
      if (!finiteNumber(value.fluidTemperature) || value.fluidTemperature <= 0) {
        diagnostics.push(diagnostic(
          'FLUID_TEMPERATURE_NOT_ABSOLUTE', 'invalid-input',
          `The ${side} fluid temperature must be finite and greater than 0 K.`,
          `${field}.fluidTemperature`,
        ));
        valid = false;
      }
      return valid;
    }

    default:
      diagnostics.push(diagnostic(
        'BOUNDARY_UNSUPPORTED_KIND', 'invalid-input',
        `The ${side} boundary kind is not supported.`,
        `${field}.kind`,
      ));
      return false;
  }
}

/**
 * Validates structure, physical inputs, and the mathematical well-posedness
 * policy for the Phase 1 plane-wall model.
 */
export function validatePlaneWallProblem(
  input: PlaneWall1DSteadyProblem,
): SolveOutcome<PlaneWallValidation> {
  const diagnostics: Diagnostic[] = [];
  const raw: unknown = input;

  if (!isRecord(raw)) {
    return {
      status: 'rejected',
      diagnostics: [diagnostic(
        'PROBLEM_INVALID_STRUCTURE', 'invalid-input',
        'The plane-wall problem must be a non-null object.',
      )],
    };
  }

  if (raw.modelId !== PLANE_WALL_1D_STEADY_MODEL_ID) {
    diagnostics.push(diagnostic(
      'MODEL_ID_UNSUPPORTED', 'unsupported-model',
      'The supplied model identifier is not the supported steady 1D plane-wall model.',
      'modelId',
    ));
  }

  const geometry = isRecord(raw.geometry) ? raw.geometry : null;
  if (!geometry) {
    diagnostics.push(diagnostic(
      'GEOMETRY_INVALID_STRUCTURE', 'invalid-input',
      'Geometry must be an object containing thickness and cross-sectional area.',
      'geometry',
    ));
  } else {
    if (!finiteNumber(geometry.thickness) || geometry.thickness <= 0) {
      diagnostics.push(diagnostic(
        'GEOMETRY_THICKNESS_NOT_POSITIVE', 'invalid-input',
        'Wall thickness must be finite and strictly positive.',
        'geometry.thickness',
      ));
    }
    if (!finiteNumber(geometry.crossSectionalArea) || geometry.crossSectionalArea <= 0) {
      diagnostics.push(diagnostic(
        'GEOMETRY_AREA_NOT_POSITIVE', 'invalid-input',
        'Cross-sectional area must be finite and strictly positive.',
        'geometry.crossSectionalArea',
      ));
    }
  }

  const conductivity = isRecord(raw.conductivity) ? raw.conductivity : null;
  if (!conductivity || conductivity.kind !== 'constant') {
    diagnostics.push(diagnostic(
      'CONDUCTIVITY_MODEL_UNSUPPORTED', 'unsupported-model',
      'Only constant thermal conductivity is supported in this milestone.',
      'conductivity',
    ));
  } else if (!finiteNumber(conductivity.k) || conductivity.k <= 0) {
    diagnostics.push(diagnostic(
      'CONDUCTIVITY_NOT_POSITIVE', 'invalid-input',
      'Thermal conductivity must be finite and strictly positive.',
      'conductivity.k',
    ));
  }

  let generationRate = 0;
  if (!isRecord(raw.generation) || typeof raw.generation.kind !== 'string') {
    diagnostics.push(diagnostic(
      'GENERATION_INVALID_STRUCTURE', 'invalid-input',
      'Generation must be either none or uniform.',
      'generation',
    ));
  } else if (raw.generation.kind === 'none') {
    generationRate = 0;
  } else if (raw.generation.kind === 'uniform') {
    if (!finiteNumber(raw.generation.volumetricGenerationRate)) {
      diagnostics.push(diagnostic(
        'GENERATION_RATE_NOT_FINITE', 'invalid-input',
        'Uniform volumetric generation rate must be finite.',
        'generation.volumetricGenerationRate',
      ));
    } else {
      generationRate = raw.generation.volumetricGenerationRate;
    }
  } else {
    diagnostics.push(diagnostic(
      'GENERATION_KIND_UNSUPPORTED', 'unsupported-model',
      'Only no generation or uniform volumetric generation is supported.',
      'generation.kind',
    ));
  }

  const boundaries = isRecord(raw.boundaries) ? raw.boundaries : null;
  if (!boundaries) {
    diagnostics.push(diagnostic(
      'BOUNDARIES_INVALID_STRUCTURE', 'invalid-input',
      'Both left and right boundary conditions are required.',
      'boundaries',
    ));
  } else {
    validateBoundary(boundaries.left, 'left', diagnostics);
    validateBoundary(boundaries.right, 'right', diagnostics);
  }

  if (diagnostics.length > 0) {
    return { status: 'rejected', diagnostics };
  }

  // At this point these fields have been structurally and numerically checked.
  const length = geometry!.thickness as number;
  const left = boundaries!.left as PlaneWallBoundaryCondition;
  const right = boundaries!.right as PlaneWallBoundaryCondition;

  if (left.kind === 'heat-flux' && right.kind === 'heat-flux') {
    const residual = left.heatFluxIntoWall
      + right.heatFluxIntoWall
      + generationRate * length;
    const magnitudeScale = Math.abs(left.heatFluxIntoWall)
      + Math.abs(right.heatFluxIntoWall)
      + Math.abs(generationRate * length);
    const tolerance = ENERGY_COMPATIBILITY_ULPS
      * Number.EPSILON
      * magnitudeScale;

    if (!Number.isFinite(residual) || !Number.isFinite(tolerance)) {
      return {
        status: 'failed',
        diagnostics: [diagnostic(
          'ENERGY_COMPATIBILITY_OVERFLOW', 'numerical-warning',
          'The prescribed-flux compatibility calculation overflowed.',
        )],
      };
    }

    if (Math.abs(residual) > tolerance) {
      return {
        status: 'rejected',
        diagnostics: [diagnostic(
          'BOUNDARY_FLUX_ENERGY_INCOMPATIBLE',
          'incompatible-boundary-conditions',
          'The two prescribed inward heat fluxes violate the steady-state global energy balance.',
          'boundaries',
          { residualPerArea: residual, tolerancePerArea: tolerance },
        )],
      };
    }

    return {
      status: 'rejected',
      diagnostics: [diagnostic(
        'BOUNDARY_FLUX_TEMPERATURE_UNDERDETERMINED',
        'incompatible-boundary-conditions',
        'The prescribed fluxes satisfy energy compatibility, but no boundary specifies an absolute temperature; the temperature field is undetermined by an additive constant.',
        'boundaries',
        { residualPerArea: residual, tolerancePerArea: tolerance },
      )],
    };
  }

  return {
    status: 'solved',
    result: {
      generationRate,
    },
    diagnostics: [],
  };
}
