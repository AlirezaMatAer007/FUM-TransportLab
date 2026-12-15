# FUM TransportLab — M1.1 implementation

This package contains the M1.1 plane-wall domain model and analytical solver files.

## Included source paths

- `src/engines/core/types/diagnostics.ts` — shared structured diagnostics.
- `src/engines/core/types/solver.ts` — shared solver outcome conventions.
- `src/engines/core/types/units.ts` — SI unit aliases.
- `src/engines/physics/heat-transfer/conduction/plane-wall/problem.ts` — plane-wall domain model.
- `src/engines/physics/heat-transfer/conduction/plane-wall/result.ts` — serializable analytical result types.
- `src/engines/physics/heat-transfer/conduction/plane-wall/validation.ts` — input and boundary compatibility validation.
- `src/engines/physics/heat-transfer/conduction/plane-wall/analyticalSolver.ts` — analytical coefficient solver, extrema evaluation, and physical profile validation.
- `src/engines/physics/heat-transfer/conduction/plane-wall/index.ts` — public API exports.

## Scope

Only steady, one-dimensional conduction through a plane wall with constant positive conductivity and optional uniform volumetric generation is implemented. No FDM, UI, visualization, extra dependency, or later milestone is included.

## Mathematical method and numerical conditioning

For constant conductivity and uniform generation:

`T(x) = a*x^2 + C1*x + C2`, where `a = -q'''/(2*k)`.

The coefficient solve uses the dimensionless coordinate `xi=x/L` and scaled unknown `B=C1*L`:

`T(xi) = Q*xi^2 + B*xi + C2`, where `Q=a*L^2`.

Both unknowns `B` and `C2` have units K. Boundary equations are assembled in these variables, each equation row is normalized by its Euclidean coefficient norm, and conditioning is assessed from the dimensionless 2-norm condition number of the normalized 2-by-2 matrix. The maximum accepted condition number is `1/sqrt(Number.EPSILON)` (about `6.7e7` for binary64). This avoids a determinant cutoff tied to physical units or wall thickness; genuinely ill-conditioned systems are still rejected.

The reported public coefficients remain dimensional: `C1=B/L` in K/m and `C2` in K.

The solver evaluates the temperature at both endpoints and at any stationary point inside `[0,L]`. A minimum below zero by more than the absolute-zero round-off allowance is rejected with `TEMPERATURE_PROFILE_BELOW_ABSOLUTE_ZERO`. The allowance is `min(1e-9 K, 64*Number.EPSILON*profileScale)`, where `profileScale` is formed from the magnitudes of the scaled profile terms and extrema. A negative minimum within that allowance is retained exactly as computed and produces a warning; the temperature profile is never clamped or altered.

The coordinate heat flux is `q''_x = -k*dT/dx`. Inward flux is `q''_in,left = q''_x(0)` and `q''_in,right = -q''_x(L)`. Convection uses `h*(T_inf - T_surface)` at either surface.

Two heat-flux boundaries are rejected separately:
- `BOUNDARY_FLUX_ENERGY_INCOMPATIBLE` when their fluxes violate `q''_in,left + q''_in,right + q'''*L = 0`.
- `BOUNDARY_FLUX_TEMPERATURE_UNDERDETERMINED` when compatible, because the absolute temperature remains undetermined by an additive constant.

The compatibility tolerance is 64 machine epsilons multiplied by the sum of magnitudes of the balance terms. It is intended only to accommodate floating-point round-off, not engineering uncertainty.

## Verification performed for this refinement

- Strict TypeScript compilation of the supplied source files with the available TypeScript 5.8.3 compiler: passed. This is a source-level compile check, not a full Vite project build.
- The specified negative-interior-temperature case (`L=0.1 m`, `k=10 W/(m·K)`, `q'''=-1,000,000 W/m³`, both surface temperatures `1 K`) was rejected. The computed minimum was `-124 K` at `x=0.05 m`.
- A valid profile with boundary temperatures `300 K` and `310 K` was solved.
- Thickness checks at `0.1 m`, `0.001 m`, and `0.000001 m` solved with finite profiles, satisfied prescribed surface temperatures, and zero energy-balance residual for the selected test case.
- All eight well-posed boundary-condition pairings (temperature, heat flux, convection; excluding two heat-flux boundaries) were exercised. The two-flux case remains governed by the existing compatibility/underdetermination validation.
- Scenario checks matching the described A–F categories were run: linear profile; uniform generation with `Tmax=312.5 K` at `x=0.05 m`; compatible and incompatible two-flux cases; two-convection case; and prescribed temperature plus zero flux. The original exact A–F numeric fixtures were not present in the supplied archive, so these checks verify the scenario behavior, not byte-for-byte reproduction of an external fixture set.
- No project-wide `npm run build` or `npm run lint` was run because the full project repository, `package.json`, `tsconfig`, and ESLint configuration were not supplied.

## Integration

Copy the updated `src/` files into the root of the existing Vite project, preserving the directory structure. No package installation is required.
