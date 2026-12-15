import type {
  Dimensionless,
  Kelvin,
  Meter,
  SquareMeter,
  Watt,
  WattPerCubicMeter,
  WattPerMeterKelvin,
  WattPerSquareMeter,
} from '../../../../core/types/units';

/**
 * Result building blocks shared by every solver of the plane-wall problem
 * (analytical now, finite differences later). Sign conventions: see `problem.ts`.
 * All structures are plain serializable data.
 */

/** State of one wall surface. */
export interface PlaneWallSurfaceState {
  /** Surface position, m (0 for the left surface, L for the right surface). */
  readonly position: Meter;
  /** Surface temperature, K. */
  readonly temperature: Kelvin;
  /** Heat flux q''_x in the +x direction, W/m². */
  readonly heatFluxInX: WattPerSquareMeter;
  /** Heat flux q''_in INTO the wall, W/m² (equals q''_x on the left, −q''_x on the right). */
  readonly heatFluxIntoWall: WattPerSquareMeter;
  /** Heat transfer rate Q̇_x = q''_x · A in the +x direction, W. */
  readonly heatRateInX: Watt;
  /** Heat transfer rate Q̇_in = q''_in · A into the wall, W. */
  readonly heatRateIntoWall: Watt;
}

export interface PlaneWallExtremum {
  readonly position: Meter;
  readonly temperature: Kelvin;
}

/**
 * Temperature extrema over 0 ≤ x ≤ L. If several positions share the extreme
 * value (e.g. an isothermal wall) the smallest x is reported.
 */
export interface PlaneWallExtrema {
  readonly maximum: PlaneWallExtremum;
  readonly minimum: PlaneWallExtremum;
}

/**
 * Global steady-state energy balance of the wall:
 *   Q̇_in,L + Q̇_in,R + Q̇_gen = residual (ideally 0).
 *
 * The surface heat rates used here are the ones implied by the BOUNDARY
 * CONDITIONS (prescribed flux, or h·(T_∞ − T_s) evaluated with the solved
 * surface temperature), not re-derived from the temperature profile, so the
 * balance is not a tautology. For prescribed-temperature surfaces the only
 * available flux is the profile-derived one.
 */
export interface PlaneWallEnergyBalance {
  /** Heat rate into the wall through the left surface, W. */
  readonly leftHeatRateIntoWall: Watt;
  /** Heat rate into the wall through the right surface, W. */
  readonly rightHeatRateIntoWall: Watt;
  /** Total generated heat q̇''' · A · L, W. */
  readonly heatGenerationRate: Watt;
  /** Q̇_in,L + Q̇_in,R + Q̇_gen, W. */
  readonly residual: Watt;
  /** |residual| divided by the sum of the magnitudes of the terms that form it. */
  readonly relativeResidual: Dimensionless;
}

/**
 * How well a solved profile satisfies one boundary condition.
 * `quantity` 'temperature': residual in K (T_surface − T_prescribed).
 * `quantity` 'heat-flux':   residual in W/m² (profile q''_in − boundary-implied q''_in).
 */
export interface PlaneWallBoundaryResidual {
  readonly quantity: 'temperature' | 'heat-flux';
  readonly residual: number;
  readonly relativeResidual: Dimensionless;
}


/** Coefficients of T(x) = quadraticCoefficient·x² + linearCoefficient·x + constant. */
export interface PlaneWallAnalyticalCoefficients {
  readonly quadraticCoefficient: number;
  readonly linearCoefficient: number;
  readonly constant: Kelvin;
}

/** Boundary residuals are ordered left, then right. */
export interface PlaneWallBoundaryResiduals {
  readonly left: PlaneWallBoundaryResidual;
  readonly right: PlaneWallBoundaryResidual;
}

/**
 * Serializable output shared with future presentation code. Evaluation
 * functions deliberately live outside this object.
 */
export interface PlaneWallAnalyticalSolution {
  readonly method: 'analytical';
  readonly thickness: Meter;
  readonly crossSectionalArea: SquareMeter;
  readonly thermalConductivity: WattPerMeterKelvin;
  readonly volumetricGenerationRate: WattPerCubicMeter;
  readonly coefficients: PlaneWallAnalyticalCoefficients;
  readonly leftSurface: PlaneWallSurfaceState;
  readonly rightSurface: PlaneWallSurfaceState;
  readonly extrema: PlaneWallExtrema;
  readonly energyBalance: PlaneWallEnergyBalance;
  readonly boundaryResiduals: PlaneWallBoundaryResiduals;
  readonly assumptions: readonly import('./problem').PlaneWallAssumption[];
}
