export {
  PLANE_WALL_1D_STEADY_MODEL_ID,
  describePlaneWallAssumptions,
  volumetricGenerationRate,
} from './problem';
export type {
  PlaneWall1DSteadyProblem,
  PlaneWallAssumption,
  PlaneWallBoundaryCondition,
  PlaneWallConductivity,
  PlaneWallGeneration,
  PlaneWallGeometry,
} from './problem';

export { validatePlaneWallProblem, ENERGY_COMPATIBILITY_ULPS } from './validation';
export type { PlaneWallValidation } from './validation';

export {
  solvePlaneWallAnalytically,
  evaluatePlaneWallTemperature,
  evaluatePlaneWallTemperatureGradient,
  evaluatePlaneWallHeatFlux,
} from './analyticalSolver';

export type {
  PlaneWallAnalyticalSolution,
  PlaneWallAnalyticalCoefficients,
  PlaneWallBoundaryResidual,
  PlaneWallBoundaryResiduals,
  PlaneWallEnergyBalance,
  PlaneWallExtrema,
  PlaneWallExtremum,
  PlaneWallSurfaceState,
} from './result';
