/**
 * SI unit aliases for the scientific engine.
 *
 * These are documentation-only aliases of `number`: they make signatures
 * self-describing but give NO compile-time unit safety. Every scientific value
 * inside `src/engines` is expressed in the SI unit named here. Temperatures are
 * ABSOLUTE temperatures in kelvin. Conversion from degrees Celsius happens at
 * the UI/engine boundary, never inside the engine.
 */

/** Length, m. */
export type Meter = number;
/** Area, m². */
export type SquareMeter = number;
/** Absolute temperature, K. */
export type Kelvin = number;
/** Temperature gradient, K/m. */
export type KelvinPerMeter = number;
/** Second derivative of temperature, K/m². */
export type KelvinPerSquareMeter = number;
/** Heat transfer rate Q̇, W. */
export type Watt = number;
/** Heat flux q'', W/m². */
export type WattPerSquareMeter = number;
/** Volumetric heat generation q̇''', W/m³. */
export type WattPerCubicMeter = number;
/** Thermal conductivity k, W/(m·K). */
export type WattPerMeterKelvin = number;
/** Convection coefficient h, W/(m²·K). */
export type WattPerSquareMeterKelvin = number;
/** Area-specific thermal resistance R'', m²·K/W. */
export type SquareMeterKelvinPerWatt = number;
/** Dimensionless quantity. */
export type Dimensionless = number;
