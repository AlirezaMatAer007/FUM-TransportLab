
import { describe, expect, it } from 'vitest';

import {
  PLANE_WALL_1D_STEADY_MODEL_ID,
  type PlaneWall1DSteadyProblem,
} from '../../../../../src/engines/physics/heat-transfer/conduction/plane-wall';

import { validatePlaneWallProblem } from '../../../../../src/engines/physics/heat-transfer/conduction/plane-wall';

function createProblem(
  overrides: Partial<PlaneWall1DSteadyProblem> = {},
): PlaneWall1DSteadyProblem {
  return {
    modelId: PLANE_WALL_1D_STEADY_MODEL_ID,
    geometry: {
      thickness: 0.1,
      crossSectionalArea: 1,
    },
    conductivity: {
      kind: 'constant',
      k: 10,
    },
    generation: {
      kind: 'none',
    },
    boundaries: {
      left: {
        kind: 'temperature',
        surfaceTemperature: 400,
      },
      right: {
        kind: 'temperature',
        surfaceTemperature: 300,
      },
    },
    ...overrides,
  };
}

describe('Plane-wall problem validation', () => {
  it('accepts a valid temperature-temperature problem', () => {
    const result = validatePlaneWallProblem(createProblem());

    expect(result.status).toBe('solved');

    if (result.status === 'solved') {
      expect(result.result.generationRate).toBe(0);
      expect(result.diagnostics).toHaveLength(0);
    }
  });

  it('rejects zero wall thickness', () => {
    const problem = createProblem({
      geometry: {
        thickness: 0,
        crossSectionalArea: 1,
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('GEOMETRY_THICKNESS_NOT_POSITIVE');
  });

  it('rejects non-positive cross-sectional area', () => {
    const problem = createProblem({
      geometry: {
        thickness: 0.1,
        crossSectionalArea: -1,
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('GEOMETRY_AREA_NOT_POSITIVE');
  });

  it('rejects non-positive thermal conductivity', () => {
    const problem = createProblem({
      conductivity: {
        kind: 'constant',
        k: 0,
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('CONDUCTIVITY_NOT_POSITIVE');
  });

  it('rejects a non-finite conductivity', () => {
    const problem = createProblem({
      conductivity: {
        kind: 'constant',
        k: Number.POSITIVE_INFINITY,
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('CONDUCTIVITY_NOT_POSITIVE');
  });

  it('rejects a surface temperature at or below absolute zero', () => {
    const problem = createProblem({
      boundaries: {
        left: {
          kind: 'temperature',
          surfaceTemperature: 0,
        },
        right: {
          kind: 'temperature',
          surfaceTemperature: 300,
        },
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('BOUNDARY_TEMPERATURE_NOT_ABSOLUTE');
  });

  it('rejects a non-positive convection coefficient', () => {
    const problem = createProblem({
      boundaries: {
        left: {
          kind: 'convection',
          convectionCoefficient: 0,
          fluidTemperature: 300,
        },
        right: {
          kind: 'temperature',
          surfaceTemperature: 350,
        },
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('CONVECTION_COEFFICIENT_NOT_POSITIVE');
  });

  it('rejects a non-finite volumetric generation rate', () => {
    const problem = createProblem({
      generation: {
        kind: 'uniform',
        volumetricGenerationRate: Number.NaN,
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('GENERATION_RATE_NOT_FINITE');
  });

  it('rejects incompatible prescribed heat fluxes', () => {
    const problem = createProblem({
      boundaries: {
        left: {
          kind: 'heat-flux',
          heatFluxIntoWall: 100,
        },
        right: {
          kind: 'heat-flux',
          heatFluxIntoWall: -90,
        },
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('BOUNDARY_FLUX_ENERGY_INCOMPATIBLE');
  });

  it('rejects compatible prescribed fluxes as underdetermined', () => {
    const problem = createProblem({
      boundaries: {
        left: {
          kind: 'heat-flux',
          heatFluxIntoWall: 100,
        },
        right: {
          kind: 'heat-flux',
          heatFluxIntoWall: -100,
        },
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('BOUNDARY_FLUX_TEMPERATURE_UNDERDETERMINED');
  });

  it('checks flux compatibility when volumetric generation is present', () => {
    const problem = createProblem({
      generation: {
        kind: 'uniform',
        volumetricGenerationRate: 1000,
      },
      boundaries: {
        left: {
          kind: 'heat-flux',
          heatFluxIntoWall: 0,
        },
        right: {
          kind: 'heat-flux',
          heatFluxIntoWall: -100,
        },
      },
    });

    const result = validatePlaneWallProblem(problem);

    // 0 + (-100) + (1000 × 0.1) = 0
    // Energy-compatible, but still underdetermined.
    expect(result.status).toBe('rejected');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('BOUNDARY_FLUX_TEMPERATURE_UNDERDETERMINED');
  });

  it('reports numerical failure if flux compatibility overflows', () => {
    const problem = createProblem({
      boundaries: {
        left: {
          kind: 'heat-flux',
          heatFluxIntoWall: 1e308,
        },
        right: {
          kind: 'heat-flux',
          heatFluxIntoWall: 1e308,
        },
      },
    });

    const result = validatePlaneWallProblem(problem);

    expect(result.status).toBe('failed');
    expect(result.diagnostics.map((item) => item.code))
      .toContain('ENERGY_COMPATIBILITY_OVERFLOW');
  });
});
