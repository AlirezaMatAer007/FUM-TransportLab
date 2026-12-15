# FUM TransportLab — Laboratory Design Specification

| Field | Value |
|---|---|
| Document | `docs/LABORATORY_DESIGN.md` |
| Status | **Proposed — Draft 1, awaiting approval** (not yet an approved specification) |
| Date | 2026-12-15 |
| Scope | Design only. No source code, packages, or existing documents are changed by this specification. |
| Companion documents | `ARCHITECTURE.md`, `DESIGN_SYSTEM.md` (approved; not modified) |
| Primary scientific authority | Incropera, DeWitt, Bergman, Lavine — *Fundamentals of Heat and Mass Transfer*, 6th ed. (supplied PDF, 1070 pp.) |

**Evidence tags used throughout this document**

| Tag | Meaning |
|---|---|
| **[S]** | Stated in the supplied Incropera PDF; section/equation number checked against the PDF text. |
| **[D]** | Derived algebraically by this specification from [S] equations, or a numerical formulation defined by the software. Not presented in the textbook in this form. |
| **[A]** | Architectural or product decision proposed here. |
| **[P]** | Future proposal, not yet specified in detail. |
| **[G]** | Gap: not adequately covered by the supplied edition. |

---

## 1. Executive Summary

The Laboratory is an interactive engineering workbench in which a student selects a physical model, configures it, solves it analytically and/or numerically, inspects the result in a real interactive 3D scientific schematic and in charts, and reads — live — the governing equation, assumptions and validity limits that correspond to *exactly* the model being solved.

Key points of this design:

1. **First vertical slice:** 1D steady-state conduction in a plane wall, constant conductivity, optional uniform volumetric generation, boundary conditions of the first (temperature), second (heat flux) and third (convection) kind. Eight of the nine left/right combinations are well-posed; the flux–flux combination is rejected (§10.3).
2. **Analytical solution** is a single closed-form family. It is reduced to two numbers (surface temperature and heat flux at $x=0$) per boundary combination (§11). **[D]**
3. **FDM solution** uses a half-cell energy-balance formulation at boundary nodes (§12). **[D]**
4. **Important scientific finding, verified numerically during design:** for constant $k$ and uniform $\dot q$, the exact solution is quadratic, so the half-cell FDM reproduces it to round-off for *every* well-posed boundary combination and any node count. The Laboratory must not fake an error. Meaningful numerical behaviour is taught through (a) an optional first-order boundary treatment (observed order 1.00 in the design-time check), (b) the algebraic/energy-balance diagnostics, and later (c) temperature-dependent $k$ and (d) transient models (§12.7, §15).
5. **3D visualization is a core, mandatory capability.** The physics engine emits renderer-independent data; a scene description layer maps it to a renderer; the renderer (Three.js proposed, **not** yet adopted) only draws (§7).
6. **Traceability:** every feature is mapped to Incropera chapters/sections with an explicit verification level; unverified items are listed rather than guessed (§3, §24, Appendix A).
7. **Roadmap:** 11 phases, each with scope, solvers, visualization, validation tests, dependencies and acceptance criteria (§21).

Changes to approved documents that need your decision are collected in §23.2.

---

## 2. Product Vision

FUM TransportLab connects four things that are usually taught separately: the **physical situation**, the **governing equation**, the **solution method** and the **visual intuition**. The Laboratory is where a student *experiments*: change a thickness, a boundary condition or a mesh and see — in 3D and in numbers — what changes and why.

Principles specific to the Laboratory (in addition to those in `ARCHITECTURE.md` §2):

1. **A result is only shown if it was computed.** Mock or placeholder data may exist only in clearly labelled preview states and must never be styled as results.
2. **The equation on screen is the equation being solved.** The Model Information panel is generated from the same model specification the solver receives.
3. **Honest numerics.** Agreement between analytical and numerical solutions is reported as it is. Exactness is explained, not hidden.
4. **Progressive disclosure.** Meaningful defaults; advanced options appear only when relevant.
5. **Physics ≠ rendering ≠ UI.** Four distinct concepts are kept separate (§7.2).

---

## 3. Scientific Reference and Traceability Policy

### 3.1 Policy

1. The supplied PDF is the primary authority. Equations, assumptions and boundary conditions are checked against it before being specified.
2. Equation numbers are recorded **only** where they were read in the PDF. Otherwise the section is cited.
3. Textbook equations **[S]**, algebraic derivations **[D]**, and software numerical formulations **[D]** are kept visibly distinct.
4. No formula is silently taken from another text. If the PDF is insufficient, the item is tagged **[G]** and a separate supplementary reference is *proposed* (§24.2) and must be approved and documented before use.
5. Textbook passages are not reproduced; explanations are original.
6. SI units internally; temperatures in kelvin internally. Radiation requires absolute temperature (Eq. 1.4 and 1.7 **[S]**).

### 3.2 Verification levels used in the reference matrix

| Level | Meaning |
|---|---|
| **Read** | Section content and the quoted equation numbers were read in the PDF during this design task. |
| **Located** | Section and equation-number range located via the PDF's table of contents/text, but content not yet read in full. Must be read before implementing that phase. |
| **Not covered** | The supplied edition does not adequately cover it. |

### 3.3 Textbook conventions that are easy to get wrong **[S]**

| Topic | Textbook convention | Laboratory convention **[A]** |
|---|---|---|
| Plane wall, no generation (Sec. 3.1) | $0\le x\le L$, $L$ = **total thickness** (Fig. 3.1) | Same: $0\le x\le L$ |
| Plane wall with generation (Sec. 3.5.1, Fig. 3.9) | $-L\le x\le +L$, so total thickness is **$2L$**; $L$ is the **half**-thickness | Software uses $0\le x\le L_\text{wall}$ with $L_\text{wall}$ the total thickness. Mapping: $x_\text{book}=x-L_\text{wall}/2$, $L_\text{book}=L_\text{wall}/2$ |
| Boundary condition forms | Table 2.2, Eq. 2.29–2.32, stated at $x=0$ | Same forms; right-boundary forms use the outward-normal consistent sign (§10) |
| Fourier's law | Eq. 2.1 (rate), Eq. 2.2 (flux) | Same |
| Molar concentration unit | kmol/m³ (symbols list) | Internal **mol/m³** (SI), display in kmol/m³ available **[A]** (§6) |

The mapping in row 2 was checked algebraically: Eq. 3.41 under $\xi=x-L_\text{wall}/2$ reduces to the form in §11.2. **[D]**

### 3.4 Notation

| Symbol | Quantity | SI unit |
|---|---|---|
| $x$ | position | m |
| $L$ | wall thickness (total) | m |
| $A$ | cross-sectional area normal to heat flow | m² |
| $k$ | thermal conductivity | W/(m·K) |
| $\dot q$ | volumetric heat generation | W/m³ |
| $T$ | temperature | K |
| $q''_x$ | heat flux in $+x$ direction | W/m² |
| $q_x=q''_xA$ | heat rate | W |
| $h$ | convection coefficient | W/(m²·K) |
| $T_\infty$ | fluid temperature | K |
| $\mathrm{Bi}=hL/k$ | Biot number (information only in steady state) | — |

---

## 4. Overall Laboratory Scope

### 4.1 Capability matrix

Availability of solution methods is stated honestly per model. "Analytical" may be exact, approximate (series, one-term, correlations) or unavailable.

| Family | Module | Steady | Transient | Analytical | Numerical | Phase |
|---|---|---|---|---|---|---|
| Heat | Plane wall, constant $k$, optional $\dot q$ | ✔ | — | Exact (closed form) | FDM | **1** |
| Heat | Composite plane wall, contact resistance | ✔ | — | Exact (piecewise / resistance network when $\dot q=0$) | FDM (interfaces) | 2 |
| Heat | Cylinder, sphere ($\pm\dot q$) | ✔ | — | Exact (constant $k$) | FDM (radial) | 3 |
| Heat | Variable $k(T)$ | ✔ | — | Exact only for restricted cases (integral form, $\dot q=0$) | Nonlinear FDM | 4 |
| Heat | Transient 1D (lumped, plane wall, cylinder, sphere, semi-infinite) | — | ✔ | Exact series, one-term, similarity | Explicit/implicit FDM | 5 |
| Heat | Convection coefficient models | — | — | Empirical correlations (not exact) | — | 6 |
| Heat | Surface radiation, view factors, enclosures | ✔ | (✔) | Closed forms for simple enclosures | Nonlinear solve | 7 |
| Heat | Combined modes | ✔ | (✔) | Resistance network only if linearized | Nonlinear solve | 8 |
| Heat | 2D steady, advanced geometries | ✔ | — | Separation of variables (restricted) | 2D FDM | 9 |
| Mass | Diffusion in stationary media (plane, radial, composite) | ✔ | ✔ | Exact for classic cases | FDM | 10 |
| Viz | Mesh-based rendering, slices, isosurfaces | — | — | — | — | 11 |

### 4.2 Out of scope (consistent with `ARCHITECTURE.md` §11)

CFD, backend services, authentication and AI features remain out of scope. Advanced multidimensional numerical simulation is excluded from the MVP and appears in the roadmap only as post-MVP (Phase 9).

---

## 5. Heat Transfer Modules

For each module: governing idea, key limitation, source. Level of source verification is in §24.

**5.1 Conduction.** Fourier's law (Eq. 2.1–2.2 **[S]**) and the heat equation (Eq. 2.19 transient/Cartesian, 2.20 steady with generation, 2.21 steady 1D without generation **[S]**) are the foundation. Resistance concepts apply only to steady, one-dimensional, **no-generation**, constant-property cases (Sec. 3.1.2 **[S]**); the textbook itself notes that a region with generation cannot be represented as a thermal-circuit element (comment 1 of Example 3.7 **[S]**). The Laboratory enforces this: the resistance network is shown only when it is valid.

**5.2 Convection.** In Phases 1–5 the convection coefficient $h$ is a *user-supplied boundary parameter* (Eq. 1.3a, 2.32, 3.8–3.9 **[S]**). From Phase 6, $h$ may be computed from empirical correlations (Ch. 7 external flow, Ch. 8 internal flow, Ch. 9 free convection). Correlations are *approximate* and carry validity ranges (Reynolds, Prandtl, Rayleigh, geometry); out-of-range use yields a **model validity warning**, never silent extrapolation.

**5.3 Radiation.** Net radiation exchange with large surroundings (Eq. 1.7 **[S]**) and the linearized coefficient $h_r$ (Eq. 1.8–1.9 **[S]**) are the entry point; resistance $R_{t,rad}=1/(h_rA)$ (Eq. 3.13 **[S]**). Full treatment uses Ch. 12 (blackbody, gray surfaces, emissivity) and Ch. 13 (view factors, enclosure networks, multimode — Sec. 13.3). Radiation is nonlinear in $T$: it requires iteration and kelvin-only temperatures.

**5.4 Combined modes.** Surface energy balance (Eq. 1.12–1.13 **[S]**): conduction, convection and radiation balance at a surface. A resistance network is valid only if the radiation term is linearized with $h_r$, which itself depends on the unknown temperatures, so iteration is needed.

---

## 6. Mass Transfer Modules (Planned Architecture)

Mass transfer is a **separate physical domain** with its own quantities, constitutive law and boundary conditions (`ARCHITECTURE.md` §4.2). It shares *mathematical* utilities (tridiagonal solver, series evaluation, grid generation), not physics code.

### 6.1 Quantities and constitutive law

| Aspect | Mass transfer (Ch. 14 **[S]**) |
|---|---|
| Fick's law | Mass basis Eq. 14.12, molar basis Eq. 14.13 **[S]** |
| Diffusion equation, constant $D_{AB}$ | Mass density: Eq. 14.47b; molar: Eq. 14.48b **[S]** (read; stated analogous to Eq. 2.19) |
| Driving quantity | Species concentration (mol/m³ or kg/m³) — not "temperature" |
| Property | Binary mass diffusivity $D_{AB}$ (m²/s) |
| Flux | Species flux (mol/(m²·s)) |
| Dimensionless groups | $\mathrm{Fo}_m=D_{AB}t/L^2$, $\mathrm{Bi}_m=h_mL/D_{AB}$ (Table 14.2 **[S]**, read) |

### 6.2 Why heat-transfer code must not simply be reused

1. **Stationary-medium approximation.** The analogy with conduction holds under the stationary-medium approximation (Sec. 14.3, located). Cases with bulk motion (Sec. 14.2, e.g. evaporation in a column) are *not* the simple analogue. The mass module must encode these validity conditions after Sec. 14.2–14.3 are read in full.
2. **Interfaces.** Section 14.5 is titled "Boundary Conditions and Discontinuous Concentrations at Interfaces": concentration may be **discontinuous** across an interface (e.g. gas solubility, Eq. 14.62 region, Sec. 14.5.2), unlike temperature in the usual conduction contact model. Composite diffusion therefore needs partition/solubility data, not just a contact "resistance".
3. **Boundary conditions.** Evaporation/sublimation (Sec. 14.5.1), solubility (14.5.2), catalytic surface reactions (14.5.3) and homogeneous reactions (Sec. 14.6) have no direct heat-transfer counterpart in the plane-wall model.
4. **Properties.** $D_{AB}$ depends on temperature, pressure and species pair; data come from Ch. 14 / Appendix A tables (to be verified before data entry).

### 6.3 Planned scope (Phase 10)

Steady and transient 1D diffusion in plane, cylindrical and spherical media; composite media with partition coefficients; boundary conditions: specified concentration, specified flux, convective mass transfer ($h_m$), solubility interface. Transient solutions reuse the *mathematical* structure through the correspondence in Table 14.2 **[S]**, implemented as an explicit variable mapping inside the mass-transfer domain, with tests that the mapping reproduces known heat-transfer results.

---

## 7. 3D Visualization System

3D is a core capability, not decoration. The Laboratory must represent: plane walls, multilayer walls, cylinders, spheres, transient fields, material interfaces, contact resistance, heat-flux vectors, boundary surfaces, internal generation, spatial temperature (or concentration) distributions, numerical meshes and nodes, and temperature-dependent material regions.

### 7.1 Required interaction

Orbit, zoom, pan, reset view; standard views (front, side, top, isometric); layer visibility toggles; boundary-condition markers; temperature colour map with colourbar and units; heat-flux arrows; mesh/node visibility; optional cutaway/cross-section; tooltips with physical quantity, value and unit; material and boundary labels. Keyboard-operable equivalents are required (§20).

### 7.2 Four concepts that must never be conflated **[A]**

| Concept | Owner | Contents | Depends on renderer? |
|---|---|---|---|
| **1. Physical geometry** | Physics engine (`engines/physics`) | Dimensions, layers, interfaces, boundary identification, coordinate system, materials | No |
| **2. Computed physical field** | Solvers (`engines/solvers`) | $T(x)$ or $C(x)$ samples, fluxes, node coordinates, provenance (`analytical`/`numerical`), diagnostics | No |
| **3. Rendering representation** | `engines/visualization` (scene description) + renderer adapter in `features/laboratory` | Meshes, colours, arrows, labels, camera presets as *plain data*; the adapter turns it into draw calls | Scene description: no. Adapter: yes |
| **4. User interaction state** | Presentation/application layer | Camera pose, visible layers, hovered item, selected view, mesh toggle, cutaway plane | UI-level, serializable |

A change of language, camera or colour map must never change concepts 1 or 2.

### 7.3 Renderer-independent interface **[A]**

```ts
// engines/visualization/scene/types.ts  — no import of any 3D or React library
export interface SceneDescription {
  readonly units: 'SI';
  readonly provenance: FieldProvenance;          // see §13.4
  readonly bodies: readonly BodySpec[];          // geometry, material id, layer id
  readonly interfaces: readonly InterfaceSpec[]; // incl. contact resistance marker
  readonly boundaries: readonly BoundaryMarkerSpec[];
  readonly field: ScalarFieldSpec | null;        // null ⇒ geometry-only preview
  readonly fluxVectors: readonly FluxVectorSpec[];
  readonly mesh: MeshSpec | null;
  readonly annotations: readonly AnnotationSpec[]; // labels with i18n keys
  readonly cameraPresets: readonly CameraPreset[];
}
export type FieldProvenance =
  | { kind: 'analytical'; solverId: string }
  | { kind: 'numerical'; solverId: string; nodes: number }
  | { kind: 'none' };                            // geometry-only schematic
```

Rules:

- `field` is `null` until a solver succeeded; the view then shows a neutral-grey schematic with an explicit label "Schematic — no solution computed".
- A field with `provenance.kind` is always accompanied by a visible provenance badge. Mock or demo data are only permitted in Storybook-style demo routes and must carry a persistent "Demonstration data" banner.
- The scene builder is a pure function: `buildScene(problem, result, viewOptions) → SceneDescription`.

### 7.4 Rendering technology evaluation **[A, no commitment]**

| Option | Strengths | Concerns |
|---|---|---|
| Three.js (direct) | Mature, large ecosystem, full control, no React coupling | Imperative API; more glue code |
| Three.js via a React integration layer (React-friendly declarative scene) | Natural fit with React/TS; component-level reuse | Extra dependency; must stay in the adapter only |
| Custom WebGL | Minimal size | High effort, no benefit |
| SVG/Canvas 2D only | Simple, accessible | Cannot satisfy the 3D requirement |

**Proposal:** adopt Three.js behind the renderer adapter, optionally with a React integration layer, at the start of the visualization work in Phase 1. **No package is installed or committed to by this document**; this is an approval item (§23). `ARCHITECTURE.md` §12 permits additions "only when justified"; the 3D mandate is the justification.

Fallback: if WebGL is unavailable or fails, show the 2D SVG boundary-condition diagram and the 1D chart (consistent with `DESIGN_SYSTEM.md` §6), with a notice.

### 7.5 Colour mapping **[A]**

`DESIGN_SYSTEM.md` §3.3 fixes the endpoints `#2563EB` (cold) and `#EF4444` (hot) and permits interpolation. Because naive sRGB blending between these two hues is not perceptually uniform and is weak for colour-vision deficiency, the design proposes interpolation in a perceptual space plus **non-colour cues**: isotherm lines, a numeric colourbar with units, and tooltip values. The temperature palette must not be reused for UI accent (design-system rule). The exact interpolation method is an approval item (§23).

### 7.6 Responsive behaviour

| Viewport | 3D area | Controls | Notes |
|---|---|---|---|
| Desktop (≥1200 px) | Large central canvas | Left setup panel, right results/model info | Mouse orbit/zoom/pan; full tooltips |
| Tablet (768–1199 px) | Canvas above, charts below | Setup in a collapsible side drawer | Touch orbit, pinch zoom, two-finger pan |
| Mobile (<768 px) | Full-width canvas, reduced pixel ratio and mesh density | Bottom sheet with tabs (Setup / View / Results / Info) | Tap-to-pin tooltips; no hover reliance; reduced default flux-arrow count |

The 3D scene and charts are **not mirrored in RTL**: the physical $x$ direction and axes are fixed and labelled; only surrounding UI mirrors (logical CSS properties, `DESIGN_SYSTEM.md` §10).

---

## 8. Laboratory Workbench UX

### 8.1 Structure

The Laboratory is a workbench with six regions. Progressive disclosure: only the region relevant to the current step is expanded.

| Region | Content |
|---|---|
| **A. Model selection** | Heat or Mass → mechanism → geometry → regime (steady/transient) → dimensionality. Unsupported combinations are shown disabled with the roadmap phase, never hidden. |
| **B. Model setup** | Geometry; material (constant $k$ now, $k(T)$ later); boundary conditions per face; internal generation toggle; **initial condition only when the regime is transient**. |
| **C. Solver configuration** | Analytical / Numerical / Compare (only if both exist); FDM node count; boundary-treatment option (half-cell second-order default; first-order educational option); tolerances only when an iterative solver is in use. |
| **D. Visualization** | 3D schematic; temperature profile chart; mesh/node toggle; colour-map and flux-arrow controls. |
| **E. Results** | Primary quantities with units; analytical/numerical comparison; error metrics; balance checks; diagnostics list. |
| **F. Model information** | Live governing equation, simplified form, assumptions, boundary conditions, validity limits, warnings, source reference. |

### 8.2 Behavioural rules

1. **Steady-state models show no initial-condition inputs.** Transient models require an explicit, physically meaningful initial condition (e.g. uniform $T_i$ or a profile) and its validity is checked.
2. Changing any setting recomputes only what is necessary and updates region F immediately.
3. Invalid input: field-level message + disabled Solve; never a fabricated result.
4. Solve is explicit (button) for numerical runs above a node threshold; analytical results may update live.
5. Meaningful default scenarios (§9.4) pre-fill the form; "Reset to scenario" is always available.
6. Layout follows `DESIGN_SYSTEM.md`: white surfaces, 1 px `#E2E8F0` borders, 8–12 px radius, subtle dot-grid only inside the simulation canvas, tabular numerals for all values.

### 8.3 Warning presentation

Warnings use the Warning token (`#D97706`) **plus an icon and text** (color alone is never sufficient — `DESIGN_SYSTEM.md` §3.2, §11). Categories and codes are defined in §15.

---

## 9. First Model: 1D Steady-State Plane Wall

### 9.1 Physical situation

A plane wall of thickness $L$ and area $A$ normal to $x$; temperature varies only in $x$; heat flows only in $x$. The wall may contain uniform volumetric generation $\dot q$. Each face has one boundary condition.

### 9.2 Governing equation **[S]/[D]**

Constant $k$ **[S]** (Eq. 3.39 for generation; Eq. 3.1/2.21 for none):

$$
\frac{d^{2}T}{dx^{2}}+\frac{\dot q}{k}=0 \qquad(\dot q=0 \Rightarrow T''=0)
$$

The general solution is $T(x)=-\dfrac{\dot q}{2k}x^{2}+C_1x+C_2$ (Eq. 3.40 form **[S]**). The one-dimensional form with variable conductivity, $\dfrac{d}{dx}\!\left(k\dfrac{dT}{dx}\right)+\dot q=0$, is the 1D reduction of Eq. 2.20 **[D]** and is shown in the model panel as *planned* (Phase 4), not solved in Phase 1.

### 9.3 Assumptions (displayed in the Model Information panel)

1. Steady state ($\partial T/\partial t=0$).
2. One-dimensional conduction in $x$ (no lateral variation; lateral edges insulated or wall laterally large).
3. Constant, isotropic, homogeneous $k$ (Phase 1).
4. Uniform volumetric generation (or none).
5. Boundary conditions as selected (§10).
6. Radiation neglected unless modelled in a later phase.
7. Convection coefficient $h$ is a given constant (not computed in Phase 1).

### 9.4 Default scenarios (illustrative values; not from the textbook)

| ID | Scenario | Left | Right | $\dot q$ | Teaching point |
|---|---|---|---|---|---|
| S1 | Pure conduction slab | Temperature | Temperature | 0 | Linear profile, constant flux (Eq. 3.3–3.5) |
| S2 | Fluid–wall–fluid | Convection | Convection | 0 | Resistance circuit (Fig. 3.1b, Eq. 3.12) |
| S3 | Heated wall, one face insulated | Heat flux $=0$ | Convection | $>0$ | Parabolic profile, zero slope at insulated face (Fig. 3.9c) |
| S4 | Surface heater | Heat flux (in) | Temperature | 0 | Neumann + Dirichlet |

Numeric defaults are chosen at implementation time and flagged "illustrative". Material property values are **not** invented here: the material library is populated only from Appendix A tables after verification (§24.3), and manual $k$ entry is always available.

---

## 10. Input and Boundary Condition Specification

### 10.1 Inputs for the Phase 1 model

| Symbol | Input | SI unit | Hard validation (blocks solve) | Soft range (warning only) |
|---|---|---|---|---|
| $L$ | Thickness | m | finite, $>0$ | $10^{-4}$–$10$ m |
| $A$ | Area | m² | finite, $>0$ | $10^{-6}$–$10^{2}$ m² |
| $k$ | Conductivity (constant) | W/(m·K) | finite, $>0$ | $10^{-2}$–$10^{3}$ |
| $\dot q$ | Uniform generation (optional) | W/m³ | finite (negative = sink allowed) | $\lvert\dot q\rvert \le 10^{9}$ |
| $T_s$ | Surface temperature | K | finite, $>0$ K | 50–3000 K |
| $q''_\text{in}$ | Heat flux into the wall | W/m² | finite | — |
| $h$ | Convection coefficient | W/(m²·K) | finite, $>0$ | $0.1$–$10^{5}$ |
| $T_\infty$ | Fluid temperature | K | finite, $>0$ K | 50–3000 K |
| $N$ | FDM node count | — | integer, $\ge 3$ | recommended $\le 2001$ |

The user may type °C; conversion to K happens at the UI/engine boundary (§19). Soft ranges are a **model-validity/approximation warning**, not an error.

### 10.2 Boundary-condition kinds **[S]/[D]**

Sign convention **[A]**: all prescribed fluxes are positive **into the wall**; $x$ increases from left to right; $q''_x$ is positive in $+x$.

| Kind | Left face $x=0$ | Right face $x=L$ | Source |
|---|---|---|---|
| Temperature (1st kind) | $T(0)=T_{s,1}$ | $T(L)=T_{s,2}$ | Eq. 2.29 **[S]**; right face by mirror **[D]** |
| Heat flux (2nd kind) | $-k\,T'(0)=q''_{\text{in},L}$ | $+k\,T'(L)=q''_{\text{in},R}$ | Eq. 2.30 **[S]**; right face **[D]** |
| Adiabatic | $T'(0)=0$ | $T'(L)=0$ | Eq. 2.31 **[S]** (special case of heat flux $=0$) |
| Convection (3rd kind) | $-k\,T'(0)=h_1\,[T_{\infty,1}-T(0)]$ | $-k\,T'(L)=h_2\,[T(L)-T_{\infty,2}]$ | Eq. 2.32 **[S]**; right face is the form of Eq. 3.45 **[S]** |

The textbook states Table 2.2 at $x=0$ only; the right-face heat-flux form is obtained by reversing the inward direction. **[D]**

### 10.3 Compatibility matrix (left × right)

| Left \ Right | Temperature | Heat flux | Convection |
|---|---|---|---|
| **Temperature** | ✔ well-posed | ✔ well-posed | ✔ well-posed ($h>0$) |
| **Heat flux** | ✔ well-posed | ✘ **rejected** | ✔ well-posed ($h>0$) |
| **Convection** | ✔ well-posed ($h>0$) | ✔ well-posed ($h>0$) | ✔ well-posed ($h_1,h_2>0$) |

**Why flux–flux is rejected.** With two prescribed fluxes only $T'$ is constrained, so $T$ is determined up to an additive constant. Furthermore, steady state requires the energy balance $q''_{\text{in},L}+q''_{\text{in},R}+\dot qL=0$ (derived from Eq. 1.11c, steady state **[D]**). If it fails, no steady solution exists; if it holds, infinitely many do. The Laboratory returns an **incompatible boundary conditions** diagnostic, explains this, and suggests adding a temperature or convection condition. It never invents a reference temperature. (A future, explicit "reference temperature" option may be considered; it is not part of Phase 1.)

Also rejected: $h\le 0$, $L\le 0$, $k\le 0$, non-finite values, $T\le 0$ K.

### 10.4 Required inputs per combination

| Face type | Inputs | Notes |
|---|---|---|
| Temperature | $T_s$ [K] | Heat rate is an output |
| Heat flux | $q''_\text{in}$ [W/m²] | Zero = adiabatic; heat rate $=q''A$ is an input-determined output |
| Convection | $h$ [W/(m²·K)], $T_\infty$ [K] | Surface temperature is an output; $\mathrm{Bi}=hL/k$ displayed for information |

### 10.5 Implementation requirements

- Analytical: closed form for all eight well-posed combinations (§11).
- Numerical: boundary rows per §12.3; the same BC object feeds both solvers.
- Validation runs **before** any solver (§15). A boundary-condition union with an exhaustive `switch` guarantees that adding a new kind (radiation, contact, mass flux) is a compile-time-visible change.

---

## 11. Analytical Solution Design

### 11.1 Strategy **[D]** (from Eq. 3.40 and Fourier's law, Eq. 2.2 **[S]**)

Integrate $T''=-\dot q/k$ twice (Eq. 3.40 form). Parameterize the two constants by the physically meaningful face quantities $T_0=T(0)$ and $q_0=q''_x(0)$:

$$
T(x)=T_0-\frac{q_0}{k}\,x-\frac{\dot q}{2k}\,x^{2},\qquad
q''_x(x)=q_0+\dot q\,x .
$$

Face-$L$ values follow immediately:

$$
q''_L=q_0+\dot qL,\qquad
T_L=T_0-\frac{q_0L}{k}-\frac{\dot qL^{2}}{2k}.
$$

Each boundary combination gives a small linear problem for $(T_0,q_0)$. Note the flux is *not* constant when $\dot q\neq0$ (stated in Sec. 3.5.1 **[S]**).

### 11.2 Closed-form results per boundary combination **[D]**

Notation: $\mathrm{Bi}_2=h_2L/k$; $R''_\text{tot}=1/h_1+L/k+1/h_2$. $q''_{\text{in},L},q''_{\text{in},R}$ are inward fluxes.

| Left–Right | $T_0$ | $q_0$ |
|---|---|---|
| T–T | $T_{s,1}$ | $\dfrac{k(T_{s,1}-T_{s,2})}{L}-\dfrac{\dot qL}{2}$ |
| T–q | $T_{s,1}$ | $-q''_{\text{in},R}-\dot qL$ |
| q–T | $T_{s,2}+\dfrac{q_0L}{k}+\dfrac{\dot qL^{2}}{2k}$ | $q''_{\text{in},L}$ |
| T–C | $T_{s,1}$ | $\dfrac{h_2(T_{s,1}-T_{\infty,2})-\dot qL\,(1+\mathrm{Bi}_2/2)}{1+\mathrm{Bi}_2}$ |
| C–T | $T_{\infty,1}-q_0/h_1$ | $\dfrac{T_{\infty,1}-T_{s,2}-\dot qL^{2}/(2k)}{1/h_1+L/k}$ |
| C–C | $T_{\infty,1}-q_0/h_1$ | $\dfrac{(T_{\infty,1}-T_{\infty,2})-\dot qL\,(1/h_2+L/(2k))}{R''_\text{tot}}$ |
| q–C | $T_{\infty,2}+\dfrac{q_0+\dot qL}{h_2}+\dfrac{q_0L}{k}+\dfrac{\dot qL^{2}}{2k}$ | $q''_{\text{in},L}$ |
| C–q | $T_{\infty,1}-q_0/h_1$ | $-q''_{\text{in},R}-\dot qL$ |

Derivation example (C–C): apply $-kT'(0)=h_1(T_{\infty,1}-T_0)$ to get $T_0=T_{\infty,1}-q_0/h_1$; apply $-kT'(L)=h_2(T_L-T_{\infty,2})$ with $q''_L=q_0+\dot qL$ and the expression for $T_L$; solve the resulting linear equation for $q_0$.

### 11.3 Consistency with the textbook

| Check | Reduction | Textbook |
|---|---|---|
| No generation, T–T | $T$ linear; $q_x=kA(T_{s,1}-T_{s,2})/L$ | Eq. 3.3, 3.4 **[S]** |
| No generation, C–C | $q''=(T_{\infty,1}-T_{\infty,2})/R''_\text{tot}$ | Eq. 3.12 **[S]** (per unit area) |
| Generation, T–T with $T_{s,1}=T_{s,2}=T_s$ | $T=T_s+\dfrac{\dot q\,x(L-x)}{2k}$, $T_\text{max}=T_s+\dfrac{\dot qL^2}{8k}$ at $x=L/2$ | Eq. 3.42–3.43 **[S]** with $L_\text{book}=L/2$ |
| Generation, adiabatic left + convection right | $T_L=T_\infty+\dot qL/h$ | Eq. 3.46 **[S]** (insulated face = midplane, Fig. 3.9c) |
| Generation, asymmetric T–T | Same family | Eq. 3.41 **[S]**; App. C Eq. C.1 **[S]** |
| Flux and convection surface relations | Same family | App. C Eq. C.10–C.13 **[S]** |

These are executable tests in §15.7.

### 11.4 Derived outputs

- Heat rates $q_x(0)=q_0A$, $q_x(L)=(q_0+\dot qL)A$ [W]; heat generated $\dot qAL$ [W].
- Surface temperatures $T_0$, $T_L$.
- **Interior extremum:** if $\dot q\ne0$ and $0<x^\*=-q_0/\dot q<L$, then $T'(x^\*)=0$ and $T(x^\*)$ is a local maximum ($\dot q>0$) or minimum ($\dot q<0$). Reported extrema must include it; evaluating only the faces would be wrong.
- Energy balance $q''_L-q''_0=\dot qL$ (identity; used as a solver self-check).
- Resistance network (series $1/(h_1A)$, $L/(kA)$, $1/(h_2A)$) **only when $\dot q=0$** (Sec. 3.1.2 **[S]**).

### 11.5 Numerical conditioning notes

Formulas are written with $1/h$ (not $h$) for the convective faces on the C-side where possible, so $h\to\infty$ approaches the T-case smoothly. Very small $h$ (large $1/h$) is flagged as a numerical warning because the problem approaches flux–flux ill-posedness.

### 11.6 Availability

Exact closed form: all eight combinations, constant $k$, uniform $\dot q$ (or none). Variable $k$ and non-uniform $\dot q$: analytical solver returns `unsupported` (Phase 4 adds restricted cases).

---

## 12. FDM Design

The finite-difference formulation below is **[D] — defined by the software**. Chapter 3 does not present it. Related textbook material: nodal networks and the energy-balance method (Sec. 4.4.1–4.4.3, Eq. 4.30 **[S]**, read in outline; Table 4.2 is two-dimensional **[S]**), and matrix solution (Sec. 4.5.1, Eq. 4.47–4.49 **[S]**, located).

### 12.1 Grid

$N\ge3$ nodes, $x_i=i\,\Delta x$, $i=0,\dots,N-1$, $\Delta x=L/(N-1)$. Nodes 0 and $N-1$ lie **on** the faces; each boundary node owns a half control volume of width $\Delta x/2$.

### 12.2 Interior nodes ($1\le i\le N-2$)

Energy balance on a control volume of width $\Delta x$ with constant $k$ and uniform $\dot q$:

$$
\frac{k}{\Delta x}\,(T_{i-1}-T_i)+\frac{k}{\Delta x}\,(T_{i+1}-T_i)+\dot q\,\Delta x=0
\;\;\Longleftrightarrow\;\;
-T_{i-1}+2T_i-T_{i+1}=\frac{\dot q\,\Delta x^{2}}{k}.
$$

Truncation error is proportional to $T^{(4)}$, which vanishes for the quadratic exact solution.

### 12.3 Boundary nodes (half-cell energy balance, second order) **[D]**

| Face | Condition | Row equation |
|---|---|---|
| Left | Temperature | $T_0=T_{s,1}$ |
| Left | Heat flux | $\dfrac{k}{\Delta x}(T_0-T_1)=q''_{\text{in},L}+\dfrac{\dot q\Delta x}{2}$ |
| Left | Convection | $\left(\dfrac{k}{\Delta x}+h_1\right)T_0-\dfrac{k}{\Delta x}T_1=h_1T_{\infty,1}+\dfrac{\dot q\Delta x}{2}$ |
| Right | Temperature | $T_{N-1}=T_{s,2}$ |
| Right | Heat flux | $\dfrac{k}{\Delta x}(T_{N-1}-T_{N-2})=q''_{\text{in},R}+\dfrac{\dot q\Delta x}{2}$ |
| Right | Convection | $\left(\dfrac{k}{\Delta x}+h_2\right)T_{N-1}-\dfrac{k}{\Delta x}T_{N-2}=h_2T_{\infty,2}+\dfrac{\dot q\Delta x}{2}$ |

Origin: inflow through the face + conduction from the neighbouring node + generation in the half cell $=0$ (Eq. 1.11c, steady **[S]**). The convection row is Newton's law (Eq. 1.3a **[S]**) in that balance.

**Optional educational scheme (first order):** drop the $\dot q\Delta x/2$ term from heat-flux and convection rows. This is the common "one-sided derivative" treatment; it is $O(\Delta x)$ when $\dot q\ne0$ (§12.7). It is offered as a clearly labelled *lower-order* option so students can observe convergence behaviour.

### 12.4 Linear system and solver

$\mathbf{A}\mathbf{T}=\mathbf{b}$ with $\mathbf{A}$ tridiagonal ($N\times N$), $\mathbf{b}$ from the rows above. Requirements:

- Direct tridiagonal (Thomas) solver, $O(N)$, `Float64Array` storage; no pivoting required because rows are (weakly) diagonally dominant with at least one strictly dominant row for every accepted BC combination.
- Detect zero/near-zero pivot and non-finite results → **convergence failure**/numerical failure diagnostic; no result returned.
- No iterative solver is needed for this model; Gauss–Seidel (Sec. 4.5.2 **[S]**) is reserved for later 2D work.

### 12.5 Error metrics

With $e_i=T_i^\text{num}-T^\text{an}(x_i)$: $E_\infty=\max_i\lvert e_i\rvert$ [K], $E_\text{rms}$ [K], location of the maximum. **Relative error** $E_\infty/\Delta T_\text{ref}$ is reported only when $\Delta T_\text{ref}=\max T^\text{an}-\min T^\text{an}$ exceeds a threshold; otherwise "not meaningful". Face-flux comparison: $\lvert q''^\text{num}-q''^\text{an}\rvert$ at both faces.

### 12.6 Conservation and energy-balance validation

Three independent measures:

1. **Algebraic residual** $\lVert\mathbf{A}\mathbf{T}-\mathbf{b}\rVert_\infty/\lVert\mathbf{b}\rVert_\infty$.
2. **Global energy balance** $R_E=(q''_L-q''_0)-\dot qL$, normalized by $\max(\lvert\dot qL\rvert,\lvert q''_0\rvert,\lvert q''_L\rvert)$.
3. **Face-flux independence:** face fluxes used in $R_E$ are computed *independently of the boundary rows*: Dirichlet faces use a second-order one-sided derivative, $q''_0=-k\,\dfrac{-3T_0+4T_1-T_2}{2\Delta x}$ (mirrored at the right face); convection faces use $h(T_\infty-T_s)$ (inward); flux faces use the prescribed value.

Reason: summing the half-cell balances telescopes to an identity if the same expressions are reused, which would make $R_E$ a tautology. With independent fluxes, $R_E$ detects genuine inconsistency (and becomes visibly nonzero for the first-order scheme with $\dot q\neq0$).

### 12.7 Expected numerical behaviour (must be respected by the UI)

| Case | Expected comparison with analytical |
|---|---|
| Constant $k$, uniform $\dot q$ (or none), half-cell scheme, **any** well-posed BC combination, **any** $N\ge3$ | Agreement to round-off, because the exact solution is quadratic and the scheme is exact for quadratics **[D]**. Not an error, not a coincidence of T–T. |
| Same, first-order boundary option, $\dot q\neq0$, at least one non-temperature face | Error $\propto\Delta x$ (first-order convergence) **[D]** |
| Same, first-order option, $\dot q=0$ or T–T | Exact (solution linear / no modified rows) **[D]** — to be confirmed by tests |
| Variable $k(T)$ (Phase 4), transient (Phase 5) | Genuine discretization error; convergence studies become meaningful |

**Design-time check.** A throw-away script in the design environment (not project tests, not run in your repository) compared the §11.2 formulas with the §12.3 half-cell system for all eight combinations at $N=3,11,101$ ($k=2.5$ W/(m·K), $L=0.3$ m, $\dot q=4\times10^{4}$ W/m³, temperatures 300–500 K, dense linear solve): the maximum difference was $\le1.8\times10^{-10}$ K. With the first-order option on a C–C case with generation, $E_\infty$ halved each time $N-1$ doubled (observed order 1.00). The repository test suite must re-establish both facts (tests T-C, T-D, §15.7). The tolerance for the round-off class (e.g. $\le10^{-9}\cdot N\cdot\max(1,\max\lvert T\rvert)$ K) must be calibrated against the actual Thomas implementation.

**Consequences for UI:** the comparison panel shows an information callout ("exact for this model: the solution is quadratic and the scheme reproduces quadratics") rather than inventing an error; round-off-level error is displayed as "≈ 0 (numerical precision)" with the raw value available on demand; the mesh-refinement chart annotates the round-off floor so it is not misread as failed convergence.

---

## 13. Results and Visualization

### 13.1 Result groups

| Group | Quantities | Notes |
|---|---|---|
| Primary | $q_x$ [W], $q''$ at both faces [W/m²], $T_0$, $T_L$ [K] | Units always visible, tabular numerals |
| Extrema | $T_\text{max}$, $T_\text{min}$ and their $x$ | Include interior extremum (§11.4) |
| Network (only if $\dot q=0$) | $R_\text{cond}$, $R_\text{conv}$, $R_\text{tot}$ [K/W] | Hidden otherwise |
| Dimensionless | $\mathrm{Bi}_i=h_iL/k$ | Information only in steady state |
| Comparison | $E_\infty$, $E_\text{rms}$, flux differences | Only when both solvers ran |
| Integrity | algebraic residual, $R_E$, diagnostics | Always visible when numerical solver ran |

### 13.2 Charts

1. $T(x)$: analytical curve + FDM nodes (markers), axis labels with units, legend, provenance.
2. $q''_x(x)$: constant for $\dot q=0$, linear for $\dot q\ne0$.
3. Error $\lvert e_i\rvert$ vs $x$ (log scale with round-off floor annotation).
4. Refinement study: $E_\infty$ vs $N$ (user-triggered; log–log; reference slope for first order).
5. Resistance circuit diagram (only when valid).

### 13.3 3D scene for the plane wall

- Slab with colour-mapped $T(x)$ and colourbar (K or °C display), isotherm planes.
- Boundary markers on each face: type icon + text label (Temperature / Heat flux / Convection + values).
- Flux arrows (length $\propto\lvert q''\rvert$, direction from the sign); for $\dot q\ne0$ arrow length varies along $x$.
- Generation: volumetric glyph/stipple with label $\dot q$ and value, shown only when $\dot q\ne0$.
- Nodes (spheres) and mesh lines when "Show mesh" is on; cutaway plane on request.
- Hover/tap tooltip: $x$, $T$, $q''_x$ with units and the solution source.
- Slab proportions are schematic; true $L$ and $A$ are labelled. A note appears when the displayed aspect ratio is not to scale.

### 13.4 Provenance rules **[A]**

Every plotted/rendered field shows a badge: **Analytical** / **Numerical (N nodes)** / **Schematic — no solution computed**. If two solvers ran, both are available and the active one is indicated. Failed solves render nothing but the diagnostics.

---

## 14. Governing Equation and Assumption System

### 14.1 Model specification (structured) **[A]**

Each model provides a `ModelSpecification` containing: `modelId`, phenomenon, geometry, coordinate system, governing equation id(s), constitutive relation(s), material-property model, boundary conditions, initial conditions (if transient), assumptions, analytical-solution availability, numerical strategy, validity limits, `ReferenceRef[]`.

### 14.2 Equation selection for the Laboratory (display) 

| Regime | $k$ | $\dot q$ | Displayed equation | Tag |
|---|---|---|---|---|
| Steady | constant | $0$ | $\dfrac{d^2T}{dx^2}=0$ (Eq. 3.1 with const. $k$) | **[S]** |
| Steady | constant | $\ne0$ | $\dfrac{d^2T}{dx^2}+\dfrac{\dot q}{k}=0$ (Eq. 3.39) | **[S]** |
| Steady | variable | $0$ | $\dfrac{d}{dx}\!\left(k\dfrac{dT}{dx}\right)=0$ (Eq. 3.1) | **[S]** — Phase 4 |
| Steady | variable | $\ne0$ | $\dfrac{d}{dx}\!\left(k\dfrac{dT}{dx}\right)+\dot q=0$ | **[D]** (1D reduction of Eq. 2.20) — Phase 4 |
| Transient | constant | any | $\rho c_p\dfrac{\partial T}{\partial t}=k\dfrac{\partial^2T}{\partial x^2}+\dot q$ | **[D]** (1D reduction of Eq. 2.19) — Phase 5 |

### 14.3 Rules

1. `describeModel(spec)` is a **pure function of the same problem object the solver receives**. There is no second source of truth.
2. A unit test asserts that the displayed equation id set equals the set derived from the problem flags (steady/transient, $k$ model, $\dot q$ kind, dimensionality).
3. Unsupported specifications display no equation, only the unsupported diagnostic.
4. The engine returns LaTeX strings and i18n **keys**; no translated prose is created inside the engine. KaTeX renders equations (same in `fa` and `en`).
5. Assumptions are items with status: *inherent* (always true for the model), *user-selected* (e.g. constant $k$), or *violated/at risk* (e.g. $\mathrm{Bi}$ extremely large with a coarse mesh). The last kind surfaces as a warning.
6. The boundary-condition equation block lists the two active face conditions with their symbols substituted by user values on demand.
7. Steady models do not render the initial-condition block; transient models render it and require it for solve.

### 14.4 Dynamic diagram

Per `DESIGN_SYSTEM.md` §6.1, a differential control-volume diagram shows incoming/outgoing flux, the generation term (only if $\dot q\ne0$) and coordinate direction, and updates consistently with the displayed equation.

---

## 15. Scientific Validation

### 15.1 Validation stages

| Stage | When | Checks | Owner |
|---|---|---|---|
| V1 Input & units | On edit | Type, finiteness, hard ranges, unit conversion validity, kelvin $>0$ | Engine (`validate`) + UI field messages |
| V2 Model support | Before solve | Model/solver `supports()` decision | Solver |
| V3 BC compatibility & well-posedness | Before solve | §10.3 matrix, $h>0$, flux–flux rejection | Domain validator |
| V4 Pre-solve numerical feasibility | Before solve | $N\ge3$, conditioning flags, $\mathrm{Bi}$ extremes | Numerical solver |
| V5 Solver diagnostics | During | Pivot, non-finite values | Numerical solver |
| V6 Post-solve | After | Algebraic residual, energy balance, analytical/numerical consistency, extremum placement | `solvers/validation` |
| V7 Release regression | CI/release | Scientific test catalogue (§15.7) | Test suite |

### 15.2 Diagnostic structure **[A]**

`Diagnostic { code, category, severity ('error'|'warning'|'info'), messageKey, params, field?, refs? }`. Codes and categories are language-independent identifiers; text comes from i18n.

### 15.3 Categories

| Category | Severity | Blocks result? | Example |
|---|---|---|---|
| Invalid input | error | Yes | $L\le0$, $T\le0$ K, NaN |
| Unsupported model | error | Yes | Variable $k$ requested in Phase 1 |
| Incompatible boundary conditions | error | Yes | Flux–flux |
| Numerical warning | warning | No | Very small $h$, very large $N$, ill-conditioning |
| Convergence failure | error | Yes | Non-finite solution, singular matrix, (iterative solvers later) |
| Model validity warning | warning | No | Property or parameter outside intended range; correlation out of range (Phase 6) |
| Approximation warning | warning/info | No | First-order boundary option in use; linearized radiation (later) |

### 15.4 Phase 1 diagnostic codes (proposal)

| Code | Category | Trigger |
|---|---|---|
| `INPUT_NOT_FINITE` | Invalid input | NaN/Infinity |
| `INPUT_NONPOSITIVE_THICKNESS` / `_AREA` / `_CONDUCTIVITY` / `_H` | Invalid input | value $\le0$ |
| `INPUT_TEMPERATURE_NOT_ABOVE_ZERO_K` | Invalid input | $T\le0$ K |
| `INPUT_NODE_COUNT_TOO_SMALL` | Invalid input | $N<3$ |
| `MODEL_VARIABLE_K_UNSUPPORTED` | Unsupported model | $k(T)$ requested |
| `BC_FLUX_FLUX_UNDERDETERMINED` | Incompatible BC | both faces heat flux |
| `NUM_SMALL_H_NEAR_ILLPOSED` | Numerical warning | $h/(k/L)$ extremely small |
| `NUM_LARGE_N` | Numerical warning | $N>2001$ |
| `NUM_SINGULAR_OR_NONFINITE` | Convergence failure | pivot/non-finite |
| `VALIDITY_PARAM_OUT_OF_SOFT_RANGE` | Model validity warning | soft ranges §10.1 |
| `APPROX_FIRST_ORDER_BC` | Approximation warning | first-order option |
| `CHECK_ENERGY_BALANCE_RESIDUAL` | Numerical warning | $R_E$ above threshold |
| `CHECK_ANALYTICAL_NUMERICAL_MISMATCH` | Numerical warning | disagreement larger than expected for the scheme class |

### 15.5 Thresholds (proposed; calibrate with tests)

Algebraic residual $\le10^{-10}$; $\lvert R_E\rvert\le10^{-8}$ for the half-cell scheme; mismatch tolerance by scheme class as in §12.7. A mismatch for the half-cell constant-$k$ case is treated as a **bug indicator**, surfaced as a warning and logged.

### 15.6 Non-negotiable behaviours

No silent clamping or coercion; no `NaN`/`Infinity` reaches a chart or the 3D scene; failed or rejected solves return no result object; partial results are never presented as final; mock data never appears as a computed result.

### 15.7 Phase 1 scientific test catalogue

| ID | Test | Expectation |
|---|---|---|
| T-A1 | T–T, $\dot q=0$ | Linear $T$; $q_x$ per Eq. 3.3–3.4 |
| T-A2 | C–C, $\dot q=0$ | $q''=\Delta T_\infty/R''_\text{tot}$ (Eq. 3.12); surface temperatures via Eq. 3.8–3.9 |
| T-A3 | T–T equal temps, $\dot q>0$ | Eq. 3.42–3.43 with $L_\text{book}=L/2$ |
| T-A4 | q(=0)–C, $\dot q>0$ | $T_L=T_\infty+\dot qL/h$ (Eq. 3.46) |
| T-A5 | App. C relations | Face-flux/convection relations C.10–C.13 reproduced |
| T-B | Random valid inputs | Analytical solution satisfies both BCs to round-off and the ODE |
| T-C | FDM vs analytical, all 8 combinations, $N=3,11,101$, $\dot q=0$ and $\ne0$ | Round-off-level agreement (half-cell) |
| T-D | First-order option, C–C, $\dot q\ne0$, $N-1$ doubling | Observed order $1.00\pm0.05$ |
| T-E | Energy balance | $R_E$ within threshold (half-cell); visibly nonzero for first-order with $\dot q\ne0$ |
| T-F | Negative tests | Flux–flux, $h\le0$, $L\le0$, $T\le0$ K, $N<3$, NaN → correct diagnostic, no result |
| T-G | Unit round-trips | °C↔K exact within round-off |
| T-H | Language invariance | Switching `fa`/`en` leaves all numeric results identical |
| T-I | Model-info consistency | Displayed equation ids = derived from problem flags |
| T-J | Mirror symmetry | Swapping faces and $x\to L-x$ yields the mirrored field (validates right-face signs) |
| T-K | Extremum | Interior extremum reported at $x^\*=-q_0/\dot q$ when inside the wall |

---

## 16. Physics Engine Architecture

### 16.1 Data flow **[A]**

```
UI state (serializable ModelConfig)
   │  unit conversion → SI, id mapping
   ▼
ProblemBuilder ──► Problem (domain object, SI, no UI language)
   │
   ▼
validate(problem)  ──► Diagnostic[]   (blocks on errors)
   │
   ▼
SolverRegistry.select(problem, mode) ──► Solver.supports()
   │
   ▼
Solver.solve(problem, options) ──► SolveOutcome (solved | rejected | failed)
   │
   ▼
postChecks(problem, outcome)  ──► residuals, balances, consistency
   │
   ▼
ResultBundle ──┬─► chart adapters (presentation)
               ├─► buildScene(...)  → SceneDescription → renderer adapter
               └─► describeModel(problem) → equations, assumptions, refs
```

### 16.2 Separation of responsibilities

| # | Concern | Location | Must not depend on |
|---|---|---|---|
| 1 | User interface | `features/laboratory/**` | — (may import engines) |
| 2 | Model configuration | `features/laboratory` (state) + `engines/problems` (builder) | React in `engines/problems` |
| 3 | Scientific domain models | `engines/physics/**` | React, i18n, chart/3D libraries, solvers |
| 4 | Physics engine (relations, properties, equations) | `engines/physics/**`, `engines/core/**` | UI, language, renderers |
| 5 | Analytical solvers | `engines/solvers/analytical/**` | Numerical solvers, UI |
| 6 | Numerical solvers | `engines/solvers/numerical/**` | Analytical solvers' internals, UI |
| 7 | Validation | domain validators beside models; post-solve checks in `engines/solvers/validation/**` | UI |
| 8 | Visualization | `engines/visualization/**` (scene data) + renderer adapter in `features/laboratory/viz3d` | Physics modules importing renderers |
| 9 | Reference metadata | `engines/physics/**/references.ts` (data only) | Everything else |

Enforcement **[A]**: an ESLint `no-restricted-imports` rule (ESLint is already in the stack) forbids `react`, `react-dom`, any 3D/chart library and anything under `features/`, `i18n/` from `engines/**`.

### 16.3 Needed from the start vs introduced later

| Introduce now (Phase 1) | Reason | Defer until | Reason |
|---|---|---|---|
| Branded SI types (`Meter`, `Kelvin`, …) | Prevents unit/kelvin mistakes cheaply | Full quantity/unit-algebra library | Not needed for one model |
| `BoundaryCondition` discriminated union | Extensibility proven by §10 | Radiation, contact, mass-flux variants | Phases 2, 7, 10 |
| `ConductivityModel` union with a single `constant` variant | Avoids breaking change in Phase 4 | Tabulated/linear $k(T)$ | Phase 4 |
| `Diagnostic` + categories | Needed by every layer | — | — |
| `Solver` / `SolveOutcome` (no result on failure) | Enforces "no fabricated result" | Solver plugin system | YAGNI |
| `ModelSpecification` + `describeModel` | Live Model Information | Generic PDE framework | Premature |
| `SceneDescription` (§7.3) | Keeps physics renderer-free | Mesh-based/isosurface description | Phase 11 |
| `ReferenceRef` | Traceability | Cross-reference tooling | Later |
| Tridiagonal solver | Needed now | Sparse/iterative solvers, workers | Phases 5–9 |
| Single-layer wall | Phase 1 | `Layer[]`, interfaces, contact | Phase 2 |
| Cartesian geometry | Phase 1 | Cylinder/sphere | Phase 3 |
| Steady-state only | Phase 1 | Time stepping, initial conditions in `Problem` | Phase 5 |

---

## 17. TypeScript Domain Model Proposal

Illustrative interfaces; names are proposals. Not code to be committed as-is.

```ts
// engines/core/types/units.ts
declare const unit: unique symbol;
export type Branded<B extends string> = number & { readonly [unit]: B };
export type Meter = Branded<'m'>;
export type SquareMeter = Branded<'m2'>;
export type Kelvin = Branded<'K'>;
export type Watt = Branded<'W'>;
export type WattPerSquareMeter = Branded<'W/m2'>;
export type WattPerCubicMeter = Branded<'W/m3'>;
export type WattPerMeterKelvin = Branded<'W/(m.K)'>;
export type WattPerSquareMeterKelvin = Branded<'W/(m2.K)'>;

// engines/physics/heat-transfer/conduction/plane-wall/problem.ts
export type ConductivityModel =
  | { readonly kind: 'constant'; readonly k: WattPerMeterKelvin };
  // Phase 4: | { kind: 'linear'; k0; beta; Tref } | { kind: 'tabulated'; ... }

export type GenerationModel =
  | { readonly kind: 'none' }
  | { readonly kind: 'uniform'; readonly qdot: WattPerCubicMeter };

export type BoundaryCondition =
  | { readonly kind: 'temperature'; readonly T: Kelvin }
  | { readonly kind: 'heat-flux'; readonly qInward: WattPerSquareMeter }   // 0 ⇒ adiabatic
  | { readonly kind: 'convection'; readonly h: WattPerSquareMeterKelvin; readonly Tinf: Kelvin };
  // Later: 'radiation' | 'convection-radiation' | 'contact' | mass-transfer kinds (separate domain)

export interface PlaneWall1DSteadyProblem {
  readonly modelId: 'heat.conduction.plane-wall.1d.steady';
  readonly geometry: { readonly thickness: Meter; readonly area: SquareMeter };
  readonly conductivity: ConductivityModel;
  readonly generation: GenerationModel;
  readonly boundaries: { readonly left: BoundaryCondition; readonly right: BoundaryCondition };
}

// engines/core/types/diagnostics.ts
export type DiagnosticCategory =
  | 'invalid-input' | 'unsupported-model' | 'incompatible-boundary-conditions'
  | 'numerical-warning' | 'convergence-failure'
  | 'model-validity-warning' | 'approximation-warning';
export interface Diagnostic {
  readonly code: string;                       // stable, language-independent
  readonly category: DiagnosticCategory;
  readonly severity: 'error' | 'warning' | 'info';
  readonly messageKey: string;                 // i18n key, no prose in engine
  readonly params?: Readonly<Record<string, number | string>>;
  readonly field?: string;                     // e.g. 'boundaries.left.h'
}

// engines/core/types/results.ts
export type FieldProvenance =
  | { readonly kind: 'analytical'; readonly solverId: string }
  | { readonly kind: 'numerical'; readonly solverId: string; readonly nodes: number }
  | { readonly kind: 'none' };

export interface Field1D {
  readonly provenance: FieldProvenance;
  readonly x: Float64Array;          // m
  readonly T: Float64Array;          // K
  readonly q: Float64Array;          // W/m2, +x direction
}

export interface PlaneWallResult {
  readonly field: Field1D;
  readonly faces: {
    readonly left:  { readonly T: Kelvin; readonly qx: WattPerSquareMeter };
    readonly right: { readonly T: Kelvin; readonly qx: WattPerSquareMeter };
  };
  readonly heatRate: { readonly left: Watt; readonly right: Watt; readonly generated: Watt };
  readonly extrema: { readonly max: Extremum; readonly min: Extremum };
}
export interface Extremum { readonly T: Kelvin; readonly x: Meter }

// engines/core/types/solver.ts
export type SupportDecision =
  | { readonly supported: true }
  | { readonly supported: false; readonly diagnostics: readonly Diagnostic[] };

export type SolveOutcome<R> =
  | { readonly status: 'solved'; readonly result: R; readonly diagnostics: readonly Diagnostic[] }
  | { readonly status: 'rejected' | 'failed'; readonly diagnostics: readonly Diagnostic[] }; // no result

export interface Solver<P, O, R> {
  readonly id: string;
  readonly kind: 'analytical' | 'numerical';
  supports(problem: P): SupportDecision;
  solve(problem: P, options: O): SolveOutcome<R>;
}

export interface FdmOptions {
  readonly nodes: number;                                   // >= 3
  readonly boundaryTreatment: 'half-cell-second-order' | 'first-order';
}

// engines/core/types/model-spec.ts
export interface ReferenceRef {
  readonly source: 'incropera-6e';
  readonly chapter: number;
  readonly section?: string;
  readonly equation?: string;                // only if verified
  readonly verification: 'read' | 'located';
}
export interface ModelSpecification {
  readonly modelId: string;
  readonly equationIds: readonly string[];   // resolved to LaTeX by the equation catalogue
  readonly assumptions: readonly AssumptionItem[];
  readonly references: readonly ReferenceRef[];
  // + geometry, coordinate system, constitutive relations, BCs, ICs, validity limits
}
export interface AssumptionItem {
  readonly id: string;
  readonly status: 'inherent' | 'user-selected' | 'at-risk';
  readonly messageKey: string;
}
```

Design notes: results are immutable; `Float64Array` for numeric fields; unions are exhaustively switched; the analytical field can be sampled at any resolution via a helper (`sampleAnalytical(problem, nPoints)`) producing a `Field1D`.

---

## 18. Folder Structure Proposal

Consistent with `ARCHITECTURE.md` §10. Only the entries marked **P1** are created in Phase 1; others are listed to show where future work lands and must not be pre-created.

```
src/
├── engines/
│   ├── core/
│   │   ├── types/          units, diagnostics, results, solver, model-spec          (P1)
│   │   ├── units/          K↔°C conversion, SI helpers                              (P1)
│   │   ├── math/           tridiagonal solver, grid utilities                       (P1)
│   │   └── constants/      σ (needed from Phase 7)
│   ├── physics/
│   │   ├── heat-transfer/
│   │   │   └── conduction/
│   │   │       └── plane-wall/   problem.ts, boundary-conditions.ts,
│   │   │                         validate.ts, model-spec.ts, references.ts           (P1)
│   │   │       (later: composite/, radial/, transient/, variable-k/)
│   │   │   (later: convection/, radiation/, combined/)
│   │   ├── mass-transfer/        (Phase 10; separate domain)
│   │   └── equations/      equation catalogue (id → LaTeX, source tag)              (P1)
│   ├── solvers/
│   │   ├── analytical/conduction/plane-wall-1d-steady.ts                            (P1)
│   │   ├── numerical/fdm/plane-wall-1d-steady.ts                                    (P1)
│   │   └── validation/     residuals, energy balance, consistency checks            (P1)
│   ├── problems/           ProblemBuilder, scenario presets                         (P1)
│   └── visualization/
│       └── scene/          SceneDescription types, buildScene (pure)                (P1, 3D milestone)
├── features/laboratory/
│   ├── workbench/          layout, region composition                               (P1)
│   ├── model-selection/ setup/ solver-config/ results/ model-info/                  (as needed)
│   └── viz3d/              renderer adapter (only place importing a 3D library)     (P1, 3D milestone)
├── data/properties/        materials with provenance (populated after verification)
└── i18n/locales/{fa,en}/laboratory.json
```

Tests live beside modules (`*.test.ts`) once a test runner is approved (`ARCHITECTURE.md` §12 lists Vitest as a potential future addition).

---

## 19. Internationalization and Units

### 19.1 Units

- Internal: SI; temperature in **kelvin** always. Conversion only at the UI↔engine boundary in `engines/core/units`; conversions are explicit, tested (T-G), and never implicit.
- UI input units: K and °C initially; display unit is a user setting. Absolute temperatures (convert with $T[\mathrm K]=T[^\circ\mathrm C]+273.15$) are distinguished from temperature *differences* (same size in K and °C); Phase 1 accepts only absolute temperatures.
- Radiation (Phase 7) accepts only kelvin internally and rejects $T\le0$ K.
- Mass transfer: internal **mol/m³** for molar concentration (SI), display in kmol/m³ available because the textbook uses kmol/m³ **[A]**.

### 19.2 Language and direction

- Scientific identifiers (model ids, BC kinds, diagnostic codes, equation ids) are language-independent; persisted scenarios store SI values and ids only, never translated labels (`ARCHITECTURE.md` §6).
- Persian: RTL, Vazirmatn; English: LTR, Inter (`DESIGN_SYSTEM.md` §4). Equations (KaTeX), numbers, units and chart axes are rendered **LTR** inside RTL layouts; units are visually separate from values.
- Numerals: default Latin digits for all scientific values in both languages; an optional Persian-digits display setting may be offered later. Inputs accept both digit systems. **[A — approval item]**
- Symbols stay conventional (Latin/Greek) in both languages.
- Language switching never recomputes physics (test T-H).
- LocalStorage: versioned key (e.g. `laboratory.scenario.v1`), storing only SI values and ids.

---

## 20. Accessibility and Responsive Design

Aligned with `DESIGN_SYSTEM.md` §3.2, §9, §11.

| Area | Requirement |
|---|---|
| Colour | No information by colour alone: icons + text for BC types and warnings; isotherms and numeric colourbar; chart series differ by marker/line style as well as colour |
| 3D keyboard access | Focusable canvas; arrow keys orbit, `+`/`−` zoom, `0` reset, `1–4` standard views, `L` layer menu; visible focus |
| 3D screen-reader access | Text summary (live region) of key results; table of node values; "Inspect points" list (focusable) as an alternative to hover tooltips |
| Motion | No decorative animation; respect `prefers-reduced-motion` (no auto-rotate, no animated arrows) |
| Touch | Targets ≥ 44 px; pinch/two-finger gestures; tap-to-pin tooltips |
| Contrast | Meet WCAG AA text contrast on all panels; Warning `#D97706` always paired with icon + text |
| Forms | Labelled numeric fields with units; errors tied to fields (`aria-describedby`); tabular numerals |
| Performance | Reduced pixel ratio, mesh density and arrow count on small/low-power devices; WebGL failure → 2D SVG fallback + notice |
| Responsive | Layouts per §7.6; panels use logical properties; charts resize; no horizontal page scroll |

---

## 21. Roadmap

Each phase is releasable on its own and must not destabilize earlier phases. Solver availability is stated honestly.

### Phase 1 — 1D steady plane wall (this document)

- **Scope:** §9–§15. Internal milestones: **M1.1** domain, validation, analytical solver, tests; **M1.2** FDM + checks + tests; **M1.3** workbench shell, charts, Model Information panel; **M1.4** 3D scene, renderer adapter, provenance badge.
- **Prerequisites:** Sec. 2.1–2.4, 3.1, 3.5.1, App. C (Read).
- **Solvers:** analytical (exact), FDM (half-cell, first-order option).
- **Visualization:** slab, BC markers, colour map, flux arrows, mesh, tooltips, cutaway.
- **Tests:** T-A1…T-K.
- **Depends on:** project shell, i18n, design tokens, approval of 3D dependency and test runner.
- **Acceptance:** §22.1.

### Phase 2 — Composite walls and contact resistance

- **Scope:** layered wall, interface temperature jump via $R''_{t,c}$, resistance network for $\dot q=0$; generation allowed per layer in numerical/piecewise-analytical form.
- **Prerequisites:** Sec. 3.1.3–3.1.4, Eq. 3.14–3.20 (Located, Eq. 3.20 Read); Table 3.1 data for contact resistance (Located; verify before data entry).
- **Solvers:** exact piecewise (resistance network when $\dot q=0$; piecewise quadratic otherwise); FDM with interface conditions **[D]**.
- **Visualization:** multilayer slab, interface planes with a temperature-jump marker, per-layer colour map.
- **Tests:** Example 3.7 of the textbook (read: $T_0=140\,^\circ$C, $T_1=115\,^\circ$C, $T_2=105\,^\circ$C for $\dot q=1.5\times10^{6}$ W/m³, $k_A=75$, $L_A=50$ mm, $k_B=150$, $L_B=20$ mm, $T_\infty=30\,^\circ$C, $h=1000$ W/(m²·K), adiabatic inner face); series-resistance and $U$ checks (Eq. 3.14–3.19).
- **Depends on:** Phase 1 (`Layer[]` generalization of geometry).
- **Acceptance:** textbook example reproduced within tolerance; interface jump equals $q''R''_{t,c}$; Phase 1 tests unchanged.

### Phase 3 — Internal generation and radial steady conduction

- **Scope:** cylinder and sphere (hollow and solid), constant $k$, with/without generation, standard BCs.
- **Prerequisites:** Sec. 3.3 (Eq. 3.23–3.36 Located), 3.4, 3.5.2, App. C Table C.1/C.2 (Read for plane wall; Located for radial).
- **Solvers:** exact; FDM in $r$ with correct area weighting (half-cell balances with $r$-dependent areas) **[D]**.
- **Visualization:** cylinder/sphere with cutaway (essential), radial colour map, radial flux arrows.
- **Tests:** textbook radial formulas; hollow-to-solid limits; critical-radius behaviour (Sec. 3.3.1, Located) as a *teaching* example only after reading.
- **Depends on:** Phase 1, 2 (resistance concept for radial no-generation).
- **Acceptance:** all radial combinations that are well-posed, with new compatibility matrix (solid-center regularity condition).

### Phase 4 — Temperature-dependent properties

- **Scope:** $k(T)$ (linear first; tabulated later), plane wall and radial.
- **Prerequisites:** Sec. 3.2 integral form (Eq. 3.21–3.22 Read); App. A property tables (Located).
- **Solvers:** analytical **only** for restricted cases (e.g. no generation via the integral form, Kirchhoff-type transformation **[D]**); otherwise numerical nonlinear FDM (Picard/Newton, face conductivities) **[D]**; convergence criteria and failure handling required. Unsupported combinations are explicit.
- **Visualization:** conductivity-region overlay, $k(T)$ plot, nonlinear temperature profile.
- **Tests:** linearization-limit checks ($\beta\to0$ recovers constant $k$), analytical special case, mesh convergence with genuine error, iteration-failure tests.
- **Depends on:** Phases 1–3. **Acceptance:** convergence failures reported, never hidden.

### Phase 5 — Transient conduction

- **Scope:** lumped capacitance (Bi check), plane wall/cylinder/sphere with convection, semi-infinite solid, constant surface temperature/flux cases; explicit initial conditions.
- **Prerequisites:** Ch. 5 (Eq. 5.1–5.13 lumped; 5.39–5.52 spatial solutions; 5.57+ semi-infinite — Located; Eq. 5.10 $\mathrm{Bi}\le0.1$ Read).
- **Solvers:** exact series with eigenvalue root finding, one-term approximation (restricted validity), similarity solutions; explicit (conditionally stable) and implicit (unconditionally stable) FDM per Sec. 5.10 (Located). Crank–Nicolson is **not** in the supplied edition **[G]**.
- **Visualization:** time slider/scrubber, field animation controlled by the user (no autoplay by default), mesh/time-step diagnostics.
- **Tests:** exact vs one-term vs FDM; stability-limit tests; lumped-limit tests; energy ($Q$) conservation (Eq. 5.43–5.46 Located).
- **Depends on:** Phases 1–3. **Acceptance:** stability violations blocked or warned; initial conditions validated.

### Phase 6 — Convection models

- **Scope:** computed $h$ from correlations: external (Ch. 7), internal (Ch. 8), free convection (Ch. 9); property evaluation at appropriate temperature; coupling to conduction boundaries.
- **Prerequisites:** Ch. 6.1–6.2, 6.6; Ch. 7–9 correlation sections (Located); Appendix A fluid properties (Located).
- **Solvers:** empirical correlations (approximate; validity ranges enforced); no "exact" label.
- **Visualization:** boundary-layer schematic (2D SVG), $h$ annotation on boundary markers.
- **Tests:** correlation spot-checks against textbook worked examples (read before implementing); out-of-range triggers warnings.
- **Depends on:** Phase 1; property data entry verified. **Acceptance:** each correlation carries its validity range and source reference.

### Phase 7 — Radiation models

- **Scope:** radiation boundary to surroundings; emissivity; gray surfaces; view factors; enclosure networks (two-surface, shields, reradiating).
- **Prerequisites:** Eq. 1.4–1.9 (Read); Ch. 12 (Sec. 12.3.3, 12.4, 12.7, 12.8 Located); Ch. 13 (Sec. 13.1–13.2; reciprocity Eq. 13.3 Located).
- **Solvers:** closed form for simple enclosures; nonlinear solve (Newton/fixed point) for radiative boundary conditions; Kelvin enforced.
- **Visualization:** surface-to-surface exchange arrows, view-factor labels, enclosure cutaway.
- **Tests:** two-surface enclosure formula, blackbody limit, $h_r$ linearization consistency.
- **Depends on:** Phases 1–2. **Acceptance:** non-absolute temperature input impossible.

### Phase 8 — Combined heat-transfer systems

- **Scope:** conduction + convection + radiation at surfaces; multimode networks (Sec. 13.3).
- **Prerequisites:** Eq. 1.12–1.13 (Read); Sec. 13.3 (Located).
- **Solvers:** coupled nonlinear numerical; network solutions only where linearization is valid and flagged as **approximation**.
- **Visualization:** per-mechanism flux arrows with colour-independent encodings.
- **Tests:** surface energy balance closure; known limits (radiation → 0, convection → 0).
- **Depends on:** Phases 6, 7. **Acceptance:** each mechanism's contribution reported; balance closes within tolerance.

### Phase 9 — Advanced geometries and multidimensional models (post-MVP)

- **Scope:** 2D steady conduction (rectangular), shape factors, limited extended surfaces; no CFD.
- **Prerequisites:** Ch. 4 (4.2–4.5 Located; Eq. 4.29 and Eq. 4.41–4.44 nodal equations Read in outline); Sec. 3.6 fins (Located).
- **Solvers:** separation of variables (restricted); 2D FDM with Gauss–Seidel/direct; convergence monitoring.
- **Visualization:** 2D field on slices, isosurfaces/isotherms, 3D extrusion; node mesh.
- **Tests:** textbook shape-factor and series cases; grid convergence.
- **Depends on:** Phase 1, mesh abstraction beyond 1D. **Note:** excluded from the MVP by `ARCHITECTURE.md` §11; requires scope approval.

### Phase 10 — Mass-transfer laboratory

- **Scope:** §6.3.
- **Prerequisites:** Ch. 14 in full (Sec. 14.1–14.7; Eq. 14.12–14.13, 14.47b–14.48b, Table 14.2 Read; remaining Located); Sec. 6.1.3, 6.2.2.
- **Solvers:** exact for classic cases; FDM; interface partition conditions.
- **Visualization:** concentration colour map (separate palette from temperature), species-flux arrows, interface concentration jump marker.
- **Tests:** mapping test against heat-transfer results via Table 14.2; solubility-interface cases from textbook examples (read before implementing).
- **Depends on:** Phases 1, 5 (mathematical utilities), mass-transfer domain model. **Acceptance:** stationary-medium validity enforced.

### Phase 11 — Advanced 3D visualization and mesh rendering

- **Scope:** mesh-based fields, volumetric/slice rendering, isosurfaces, performance tiers, export of views (PNG/SVG).
- **Prerequisites:** stable `SceneDescription`; solver outputs with mesh data.
- **Solvers:** none new.
- **Tests:** visual regression with fixed scenes; performance budgets; accessibility checks.
- **Depends on:** Phases 1–10 as needed. **Acceptance:** same data → same scene; renderer swappable behind the adapter.

---

## 22. Acceptance Criteria

### 22.1 Phase 1 (plane-wall model)

1. Eight boundary combinations solve analytically; flux–flux is rejected with an explanatory diagnostic; no result appears for any rejected/failed case.
2. Analytical results satisfy tests T-A1…T-A5, T-B, T-J, T-K.
3. FDM matches the analytical solution to round-off for constant $k$ with the half-cell scheme (T-C); first-order option shows order ≈ 1 (T-D); energy balance checks pass (T-E).
4. UI never shows initial-condition inputs; Model Information panel switches equations correctly (T-I).
5. Language switch leaves numeric results unchanged (T-H).
6. 3D view supports orbit/zoom/pan/reset/standard views/layers/BC markers/colour map/flux arrows/mesh/cutaway/tooltips and shows provenance; WebGL fallback works.
7. Keyboard and screen-reader alternatives exist (§20).
8. No mock data is presented as computed data.
9. No change to `engines/**` imports a UI, i18n, chart, or 3D library.

### 22.2 This design document

Accepted when: scientifically consistent with the supplied PDF; covers Phase 1 and long-term scope; treats 3D as core; separates physics, rendering and UI; defines BCs carefully; distinguishes steady and transient inputs; assigns analytical/numerical responsibilities; defines validation; avoids premature complexity; provides a roadmap; and its open decisions are explicit (§23).

---

## 23. Risks and Technical Decisions

### 23.1 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Students see "zero error" and think the comparison is broken | Pedagogical | Information callout, first-order option, later phases with real discretization error (§12.7) |
| Round-off misread as convergence failure | Confusion | Floor annotation, "≈0" display convention |
| Textbook half-thickness vs total-thickness convention misused | Wrong equations | Mapping documented (§3.3); tests T-A3/T-A4 |
| Resistance network shown when invalid | Wrong physics | Network gated on $\dot q=0$ (§11.4) |
| 3D performance on mobile | Usability | Quality tiers, reduced density, 2D fallback |
| 3D dependency size/maintenance | Bundle, upkeep | Isolated adapter, lazy loading, approval before adoption |
| Mass-transfer analogy over-applied | Wrong physics | Separate domain, stationary-medium checks, interface partition model |
| Equation numbers mis-cited | Credibility | Only Read-level numbers cited; Located-level cited by section |
| Scope creep into multi-D/CFD | Delay | Post-MVP gating (§21 Phase 9) |

### 23.2 Proposed changes or extensions to the approved documents (need your approval)

| # | Item | Why |
|---|---|---|
| 1 | Add a 3D rendering dependency (Three.js, optionally with a React integration layer) | The 3D mandate cannot be met with SVG/Plotly alone; `ARCHITECTURE.md` §12 allows additions "only when justified" |
| 2 | Use `engines/visualization` for renderer-independent *scene description* and put the renderer adapter in `features/laboratory/viz3d` | `ARCHITECTURE.md` lists `engines/visualization` without defining its content; this keeps physics renderer-free |
| 3 | Colour-map interpolation in a perceptual space plus isotherm/numeric cues, using `#2563EB`/`#EF4444` as endpoints | `DESIGN_SYSTEM.md` §3.3 permits interpolation; naive blending is weak for accessibility |
| 4 | Internal molar concentration in mol/m³ (textbook uses kmol/m³) | SI base-unit consistency |
| 5 | Latin digits for scientific values by default in Persian UI | Consistency with equations, units and copy/paste |
| 6 | Adopt a test runner (Vitest is already listed as a potential future addition) in Phase 1 | The validation requirements are test-driven |
| 7 | ESLint import restrictions on `engines/**` | Enforces architectural principle 2 |
| 8 | Phase 9 (2D/multi-D) is post-MVP | `ARCHITECTURE.md` §11 excludes advanced multidimensional simulation from the MVP |
| 9 | Coordinate convention $0\le x\le L$ with $L$ = total thickness | Simplest for layers; mapping to the textbook's $\pm L$ form documented in §3.3 |

### 23.3 Decision log

| ID | Decision | Status |
|---|---|---|
| D-01 | Half-cell energy-balance boundary rows are the default FDM scheme | Proposed |
| D-02 | First-order boundary scheme available only as a labelled educational option | Proposed |
| D-03 | Flux–flux rejected; no implicit reference temperature | Proposed |
| D-04 | Failed solves return no result object | Proposed |
| D-05 | Equations displayed derive from the problem object that is solved | Proposed |
| D-06 | Mass transfer is a separate physical domain | Consistent with `ARCHITECTURE.md` §4.2 |

---

## 24. References

### 24.1 Traceability matrix (Incropera, DeWitt, Bergman, Lavine, 6th ed.)

"Verification": **Read** / **Located** / **Not covered** (§3.2). "Tests" refer to §15.7 or the phase's tests.

| Feature | Primary section | Equations / concepts | Verification | Additional references | Required tests |
|---|---|---|---|---|---|
| Conduction rate law | 2.1 | Eq. 2.1, 2.2 | Read | — | T-A1 |
| Heat equation forms | 2.3 | Eq. 2.19, 2.20, 2.21; cylindrical/spherical 2.24, 2.27 | Read (2.19–2.21), Located (2.24, 2.27) | — | T-I |
| Boundary conditions | 2.4 | Table 2.2, Eq. 2.29–2.32 | Read | — | T-B, T-J |
| Plane wall, no generation | 3.1.1 | Eq. 3.1–3.5 | Read | — | T-A1 |
| Thermal resistance | 3.1.2 | Eq. 3.6–3.13 | Read (3.6, 3.8, 3.9, 3.12, 3.13) | — | T-A2 |
| Composite wall | 3.1.3 | Eq. 3.14–3.19 | Located | — | Phase 2 |
| Contact resistance | 3.1.4 | Eq. 3.20, Table 3.1 | Read (3.20), Located (Table 3.1) | Check data source in Table 3.1 notes | Phase 2 |
| Variable $k$, integral form | 3.2 | Eq. 3.21–3.22 | Read | Carslaw & Jaeger for nonlinear conduction **[G]** | Phase 4 |
| Radial systems | 3.3.1–3.3.2, 3.4 | Eq. 3.23–3.36, Table 3.3 | Located | — | Phase 3 |
| Plane wall with generation | 3.5.1 | Eq. 3.39–3.48; App. C Table C.1, C.2 | Read | — | T-A3, T-A4, T-A5 |
| Radial with generation | 3.5.2; App. C | Table C.1, C.2 | Located | — | Phase 3 |
| Fins / extended surfaces | 3.6 | — | Located | — | Phase 9 |
| FDM nodal method | 4.4.1–4.4.3 | Eq. 4.29–4.30, Table 4.2 (2D) | Read (outline) | LeVeque (1D discretization, order of accuracy) | T-C, T-D |
| Solving FD equations | 4.5 | Eq. 4.47–4.49, Gauss–Seidel, precautions | Located | — | T-C |
| Lumped capacitance | 5.1–5.3 | Eq. 5.1–5.26; Bi $\le0.1$ (Eq. 5.10) | Located (Read: Eq. 5.10 form) | — | Phase 5 |
| Plane wall/radial transient | 5.5–5.6 | Eq. 5.27–5.52, Table 5.1 | Located | — | Phase 5 |
| Semi-infinite, constant surface conditions | 5.7–5.8 | Eq. 5.53–5.68 | Located | — | Phase 5 |
| Transient FDM, stability | 5.10 | Eq. 5.76–5.97 | Located | Crank–Nicolson **[G]** → LeVeque | Phase 5 |
| Convection fundamentals | 6.1–6.2, 6.6 | $h$ definitions, Nu, Re, Pr | Located | — | Phase 6 |
| External / internal / free convection | 7, 8, 9 | Empirical correlations | Located | — | Phase 6 |
| Convection mass transfer | 6.1.3, 6.2.2, 6.7, 7–9 mass sections | $h_m$, analogy | Located | Bird–Stewart–Lightfoot; Cussler **[G]** for depth | Phase 10 |
| Radiation rate equations | 1.2.3 | Eq. 1.4–1.9 | Read | — | Phase 7 |
| Radiation properties | 12.3–12.8 | Stefan–Boltzmann, emissivity, gray surface | Located | — | Phase 7 |
| View factors, enclosures | 13.1–13.2 | Eq. 13.1–13.25 (e.g. reciprocity 13.3) | Located | — | Phase 7 |
| Multimode heat transfer | 13.3; 1.3.2 | Eq. 1.12, 1.13, 13.27 | Read (1.12, 1.13), Located (13.27) | — | Phase 8 |
| Mass diffusion basics | 14.1 | Fick's law Eq. 14.12, 14.13 | Read (by reference), Located | — | Phase 10 |
| Nonstationary media | 14.2 | Absolute vs diffusive flux | Located | — | Phase 10 |
| Stationary-medium approximation | 14.3 | Validity conditions | Located | — | Phase 10 |
| Mass diffusion equation | 14.4 | Eq. 14.47b, 14.48b | Read | — | Phase 10 |
| Interface conditions / solubility | 14.5 | Eq. 14.58–14.62 region | Located | — | Phase 10 |
| Reactions in diffusion | 14.6 | Eq. 14.64 region | Located | — | Phase 10 |
| Transient diffusion | 14.7, Table 14.2 | $\mathrm{Fo}_m$, $\mathrm{Bi}_m$ mapping | Read (Table 14.2) | Crank (*Mathematics of Diffusion*) for non-textbook cases **[G]** | Phase 10 |
| Material property data | Appendix A | Tables A.x | Located | — | Verified data entry before use |
| Colour maps for science | — | Not in textbook | Not covered | Crameri et al. (2020) | Accessibility review |
| 3D visualization / meshes | — | Not in textbook | Not covered | Three.js documentation (technical) | Phase 1 M1.4, Phase 11 |

### 24.2 Supplementary references (proposed; **not consulted** in this task; require approval and separate documentation before use)

1. H. S. Carslaw, J. C. Jaeger, *Conduction of Heat in Solids*, 2nd ed., Oxford University Press, 1959 — analytical conduction solutions beyond the supplied edition.
2. S. V. Patankar, *Numerical Heat Transfer and Fluid Flow*, Hemisphere, 1980 — control-volume discretization, variable properties.
3. R. J. LeVeque, *Finite Difference Methods for Ordinary and Partial Differential Equations*, SIAM, 2007 — accuracy/stability analysis, Crank–Nicolson.
4. J. Crank, *The Mathematics of Diffusion*, 2nd ed., Oxford University Press, 1975 — diffusion solutions.
5. R. B. Bird, W. E. Stewart, E. N. Lightfoot, *Transport Phenomena*, 2nd ed., Wiley, 2002 — species transport depth.
6. E. L. Cussler, *Diffusion: Mass Transfer in Fluid Systems*, 3rd ed., Cambridge University Press, 2009 — interface/solubility and concentrated systems.
7. F. Crameri, G. E. Shephard, P. J. Heron, "The misuse of colour in science communication", *Nature Communications* 11, 5444 (2020) — colour-map guidance.

### 24.3 Identified gaps in the supplied edition **[G]**

- Crank–Nicolson and other advanced time integrators.
- Nonlinear conduction with generation and $k(T)$ beyond the integral form.
- 3D visualization, mesh rendering and colour science (outside scope of a heat-transfer text).
- Detailed numerical analysis (order of accuracy, conditioning) beyond the textbook's practical treatment.
- Concentrated multicomponent diffusion and detailed property models for $D_{AB}(T,p,C)$ (beyond the textbook's binary, stationary-medium treatment, to be confirmed on reading Ch. 14 fully).

---

## Appendix A — Verification Summary

### A.1 Sections directly consulted in the supplied PDF

Front matter and table of contents; 1.2.3 (Eq. 1.4–1.9); 1.3.1–1.3.2 (Eq. 1.11c, 1.12, 1.13); 2.1 (Eq. 2.1, 2.2); 2.3 (Eq. 2.19–2.21); 2.4 (Table 2.2, Eq. 2.29–2.32); 3.1.1–3.1.2 (Eq. 3.1–3.13); 3.1.4 (Eq. 3.20); 3.2 (Eq. 3.21–3.22); 3.5.1 (Eq. 3.39–3.48, Example 3.7); Appendix C (Tables C.1, C.2, Eq. C.1, C.10–C.13); 4.4 (Table 4.2; Eq. 4.29, 4.41–4.44, 4.30 in outline); 5.1 (Eq. 5.10 context); 14.4.2 (Eq. 14.47b, 14.48b); 14.7 (Table 14.2). Equation-number lists for Ch. 3, 4, 5, 13, 14 were scanned to confirm numbering.

### A.2 Scientific details **not** verified from the supplied PDF

- Contents of Sec. 3.1.3, 3.3, 3.5.2 (radial), 3.6, Ch. 4.2–4.3, 4.5, Ch. 5 beyond cited items, Ch. 6–13, 14.1–14.3, 14.5–14.6 — located only; to be read before implementing the corresponding phase.
- Equation formulas whose numbers were seen only in text extraction with garbled symbols (e.g. Eq. 3.14–3.19, 3.23–3.36, 5.x, 13.x, 14.58–14.64): cited by number range or section only.
- Stability criteria values for explicit FDM (Sec. 5.10.1), validity range of the one-term approximation (Sec. 5.5.2), validity conditions of the stationary-medium approximation (Sec. 14.3).
- Material property values (Appendix A), emissivities, diffusivities, contact-resistance values.
- Any statement outside the PDF (e.g. numerical-analysis claims) is tagged **[D]** and validated by tests, not by the textbook.

### A.3 Assumptions and architectural decisions requiring approval

See §23.2 (items 1–9) and §10.3 (flux–flux rejection), §12.7 (exactness behaviour and first-order option), §19.2 (digits), §3.3 (coordinate convention).
