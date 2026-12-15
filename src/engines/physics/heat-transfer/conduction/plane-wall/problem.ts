import type {
  Kelvin,
  Meter,
  SquareMeter,
  WattPerCubicMeter,
  WattPerMeterKelvin,
  WattPerSquareMeter,
  WattPerSquareMeterKelvin,
} from '../../../../core/types/units';

/**
 * Domain model: one-dimensional, steady-state conduction through a plane wall.
 *
 * This file defines the PHYSICAL PROBLEM only. It is independent of the method
 * used to solve it (analytical now, finite differences later) and contains
 * serializable data only (no functions, no class instances).
 *
 * ── Governing equation (constant k, uniform generation) ──────────────────────
 *   d/dx( k dT/dx ) + q̇''' = 0   ⇒   d²T/dx² = −q̇'''/k
 *
 * ── Coordinates ──────────────────────────────────────────────────────────────
 *   0 ≤ x ≤ L, L = TOTAL wall thickness.
 *   Left surface  x = 0 (outward unit normal −x).
 *   Right surface x = L (outward unit normal +x).
 *
 * ── Sign conventions (used everywhere in the engine) ─────────────────────────
 *   q''_x   heat flux in the +x direction, W/m². Fourier: q''_x = −k dT/dx.
 *           Positive when heat flows from left to right.
 *   q''_in  heat flux INTO the wall through a surface, W/m². Positive when heat
 *           enters the wall. Prescribed-flux boundary conditions use this sign
 *           at BOTH surfaces:
 *               left : q''_in,L =  q''_x(0)
 *               right: q''_in,R = −q''_x(L)
 *   Q̇       heat transfer rate, W. Q̇ = q'' · A, carrying the sign of the flux
 *           it is computed from (Q̇_x = q''_x A, Q̇_in = q''_in A).
 *   q̇'''    volumetric generation, W/m³. Positive = heat source, negative = sink.
 *
 * ── Steady-state energy balance ──────────────────────────────────────────────
 *   q''_x(L) − q''_x(0) = q̇''' L   ⇔   q''_in,L + q''_in,R + q̇''' L = 0
 *   (net heat entering through the surfaces + generated heat = 0).
 *
 * ── Convection ───────────────────────────────────────────────────────────────
 *   Newton's law with the OUTWARD normal n: q''_out = h (T_s − T_∞).
 *   Heat entering the wall is therefore q''_in = h (T_∞ − T_s) at BOTH
 *   surfaces. (Left: −k T'(0) = h [T_∞ − T(0)]. Right: −k T'(L) = h [T(L) − T_∞].)
 *
 * Structural shape (which properties exist) is guaranteed by TypeScript.
 * Numerical and physical validity of the values is checked by
 * `validatePlaneWallProblem`.
 */

export const PLANE_WALL_1D_STEADY_MODEL_ID = 'heat.conduction.plane-wall.1d.steady';

export interface PlaneWallGeometry {
  /** Total wall thickness L, m. Must be > 0. */
  readonly thickness: Meter;
  /** Uniform cross-sectional area A normal to x, m². Must be > 0. */
  readonly crossSectionalArea: SquareMeter;
}

/** Thermal conductivity model. Only constant k is supported in this milestone. */
export type PlaneWallConductivity = {
  readonly kind: 'constant';
  /** Thermal conductivity k, W/(m·K). Must be > 0. */
  readonly k: WattPerMeterKelvin;
};

export type PlaneWallGeneration =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'uniform';
      /** Volumetric generation q̇''', W/m³. Negative = sink. Must be finite. */
      readonly volumetricGenerationRate: WattPerCubicMeter;
    };

/** Boundary condition on one wall surface (sign conventions: see file header). */
export type PlaneWallBoundaryCondition =
  | {
      /** First kind: prescribed surface temperature. */
      readonly kind: 'temperature';
      /** Absolute surface temperature T_s, K. Must be > 0. */
      readonly surfaceTemperature: Kelvin;
    }
  | {
      /** Second kind: prescribed heat flux. Zero means adiabatic. */
      readonly kind: 'heat-flux';
      /** Heat flux INTO the wall q''_in, W/m². Finite; may be negative. */
      readonly heatFluxIntoWall: WattPerSquareMeter;
    }
  | {
      /** Third kind: convection to an ambient fluid. */
      readonly kind: 'convection';
      /** Convection coefficient h, W/(m²·K). Must be > 0 (use `heat-flux` = 0 for adiabatic). */
      readonly convectionCoefficient: WattPerSquareMeterKelvin;
      /** Absolute fluid temperature T_∞, K. Must be > 0. */
      readonly fluidTemperature: Kelvin;
    };

export interface PlaneWall1DSteadyProblem {
  readonly modelId: typeof PLANE_WALL_1D_STEADY_MODEL_ID;
  readonly geometry: PlaneWallGeometry;
  readonly conductivity: PlaneWallConductivity;
  readonly generation: PlaneWallGeneration;
  readonly boundaries: {
    readonly left: PlaneWallBoundaryCondition;
    readonly right: PlaneWallBoundaryCondition;
  };
}

/** Volumetric generation rate q̇''' in W/m³ (0 when there is no generation). */
export function volumetricGenerationRate(generation: PlaneWallGeneration): WattPerCubicMeter {
  switch (generation.kind) {
    case 'none':
      return 0;
    case 'uniform':
      return generation.volumetricGenerationRate;
  }
}

export interface PlaneWallAssumption {
  /** Stable, language-independent identifier. */
  readonly id: string;
  /** `inherent`: part of the model. `user-selected`: follows from the chosen inputs. */
  readonly status: 'inherent' | 'user-selected';
  /** English description; the UI should localize by `id`. */
  readonly description: string;
}

/** Assumptions under which the plane-wall analytical/numerical solutions are valid. */
export function describePlaneWallAssumptions(
  problem: PlaneWall1DSteadyProblem,
): readonly PlaneWallAssumption[] {
  const assumptions: PlaneWallAssumption[] = [
    {
      id: 'STEADY_STATE',
      status: 'inherent',
      description: 'Steady state: temperature does not change with time.',
    },
    {
      id: 'ONE_DIMENSIONAL_CONDUCTION',
      status: 'inherent',
      description: 'Heat flows only in the x direction; temperature varies only with x.',
    },
    {
      id: 'CONSTANT_PROPERTIES',
      status: 'inherent',
      description: 'Thermal conductivity is constant, isotropic and homogeneous.',
    },
    {
      id: 'UNIFORM_CROSS_SECTION',
      status: 'inherent',
      description: 'The cross-sectional area is uniform along x.',
    },
    {
      id: 'NO_RADIATION',
      status: 'inherent',
      description: 'Radiation is neglected; no radiation boundary condition is modelled.',
    },
    problem.generation.kind === 'uniform'
      ? {
          id: 'UNIFORM_VOLUMETRIC_GENERATION',
          status: 'user-selected',
          description: 'Heat is generated uniformly throughout the wall volume.',
        }
      : {
          id: 'NO_VOLUMETRIC_GENERATION',
          status: 'user-selected',
          description: 'There is no volumetric heat generation.',
        },
    describeBoundaryAssumption('left', problem.boundaries.left),
    describeBoundaryAssumption('right', problem.boundaries.right),
  ];

  if (
    problem.boundaries.left.kind === 'convection' ||
    problem.boundaries.right.kind === 'convection'
  ) {
    assumptions.push({
      id: 'CONSTANT_CONVECTION_PARAMETERS',
      status: 'user-selected',
      description:
        'The convection coefficient and fluid temperature are given constants, not computed from correlations.',
    });
  }

  return assumptions;
}

function describeBoundaryAssumption(
  side: 'left' | 'right',
  boundary: PlaneWallBoundaryCondition,
): PlaneWallAssumption {
  const sideId = side.toUpperCase();
  switch (boundary.kind) {
    case 'temperature':
      return {
        id: `BOUNDARY_${sideId}_TEMPERATURE`,
        status: 'user-selected',
        description: `The ${side} surface is held at a prescribed uniform temperature.`,
      };
    case 'heat-flux':
      return {
        id: `BOUNDARY_${sideId}_HEAT_FLUX`,
        status: 'user-selected',
        description: `A prescribed uniform heat flux enters the wall through the ${side} surface.`,
      };
    case 'convection':
      return {
        id: `BOUNDARY_${sideId}_CONVECTION`,
        status: 'user-selected',
        description: `The ${side} surface exchanges heat by convection with a fluid at uniform temperature.`,
      };
  }
}
