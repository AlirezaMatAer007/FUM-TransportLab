FUM TransportLab — Software Architecture

Document: Architecture Specification
Status: Approved — Initial Architecture
Project: FUM TransportLab
Primary Reference: Fundamentals of Heat and Mass Transfer, 6th Edition — Incropera, DeWitt, Bergman and Lavine.

---

1. Project Overview

FUM TransportLab is an interactive educational web application designed to support the learning, analysis, simulation, and problem-solving of Transport Phenomena.

The initial scientific scope includes:

- Heat Transfer
- Mass Transfer

The application aims to connect physical phenomena, governing equations, analytical and numerical solutions, and interactive visualizations.

The application is intended to be extensible, maintainable, scientifically consistent, and suitable for future expansion.

2. Architectural Principles

The following principles govern the design and implementation of the project:

1. Separation of concerns between the user interface, application logic, scientific models, numerical solvers, and data.
2. The scientific computing engine must remain independent of React and browser-specific APIs.
3. Physical models must be independent of the numerical or analytical methods used to solve them.
4. Scientific calculations must use SI units internally.
5. The application must support Persian and English interfaces.
6. Language changes must not affect scientific calculations or stored physical data.
7. Every scientific model must explicitly define its assumptions, applicable conditions, and limitations.
8. Numerical results must be validated whenever applicable.
9. New features must be introduced incrementally.
10. Avoid unnecessary dependencies and premature abstraction.

3. High-Level Architecture

The application consists of six logical layers.

3.1. Presentation Layer

Responsible for:

- User interface
- Pages and navigation
- Interactive controls
- Input forms
- Displaying equations, results, and visualizations
- Language-dependent presentation

Technology: React and TypeScript.

The presentation layer must not contain scientific calculation logic.

3.2. Application Layer

Responsible for:

- Coordinating application workflows
- Connecting user interactions to domain operations
- Managing application-level state
- Coordinating problem execution and result presentation

3.3. Learning Domain

Responsible for:

- Educational content
- Scientific concepts
- Step-by-step equation derivations
- Explanations of physical assumptions
- Learning progress and lesson structure

3.4. Problem Domain

Responsible for:

- Problem definitions
- Input validation
- Initial and boundary conditions
- Physical assumptions
- Selecting appropriate solving strategies
- Evaluating expected and calculated results

3.5. Scientific Computing Layer

Contains:

- Core mathematical utilities
- Physical models
- Governing equations
- Analytical solvers
- Numerical solvers
- Validation utilities

This layer must not depend on React or the presentation layer.

3.6. Infrastructure Layer

Responsible for:

- Local storage
- Application settings
- Data access
- Shared utilities
- Localization configuration

Initial persistence strategy: LocalStorage.

No backend or online database is required for the MVP.

4. Scientific Domain Architecture

4.1. Heat Transfer

Initial subdomains:

- Conduction
- Convection
- Radiation

Future extensions may include:

- Transient heat transfer
- Multidimensional heat transfer
- Combined heat transfer modes
- Extended surfaces
- Heat exchangers

4.2. Mass Transfer

Initial subdomains:

- Molecular diffusion
- Convective mass transfer

Future extensions may include:

- Transient diffusion
- Multidimensional diffusion
- Combined mass transfer mechanisms
- More advanced transport models

Heat transfer and mass transfer must have separate physical models while sharing appropriate mathematical and computational utilities.

5. Solving Strategy

The application must support both analytical and numerical solutions.

5.1. Analytical Priority

When a valid analytical solution is available and appropriate for the problem, it should be prefe
[12/14/2026 8:52 PM] ALIREZA: rred.

5.2. Numerical Solutions

Numerical methods should be used when:

- An analytical solution is unavailable.
- The problem geometry or boundary conditions require numerical treatment.
- Variable properties or other complexities prevent a practical analytical solution.
- A numerical comparison is educationally useful.

5.3. Solution Comparison

When both methods are applicable, the application should support comparison of:

- Analytical and numerical results
- Approximation errors
- Convergence behavior
- Physical consistency

5.4. Solver Independence

Physical models must not be coupled to a particular solving algorithm.

A physical problem should be representable independently of whether it is solved analytically or numerically.

6. Internationalization (i18n)

The application must support:

- Persian (fa)
- English (en)

Requirements:

- Persian interface: RTL.
- English interface: LTR.
- Scientific symbols and equations must remain language-independent.
- Scientific identifiers must not depend on translated labels.
- Physical values and units must remain independent of interface language.
- Language preference should persist using LocalStorage.
- Educational content should support separate Persian and English translations.

7. Units and Scientific Data

- SI units must be used internally.
- Physical quantities must be represented with explicit units.
- Temperature must be handled correctly in absolute-temperature equations.
- Radiation equations requiring absolute temperature must use Kelvin.
- Unit conversions must be explicit and validated.
- Scientific constants and material properties must be stored separately from presentation text.

8. Scientific Validation

Every physical model and solver should define:

- Required input parameters
- Input constraints
- Governing equations
- Assumptions
- Initial conditions, where applicable
- Boundary conditions, where applicable
- Validity range
- Expected output quantities
- Numerical accuracy criteria, where applicable

The application must not present an unverified numerical result as a scientifically reliable solution.

9. Visualization Architecture

Visualization is a shared subsystem.

It should support:

- Temperature distributions
- Concentration distributions
- Spatial profiles
- Time-dependent profiles
- Parameter sensitivity
- Comparison of multiple solutions

Visualization components must receive prepared scientific data rather than implementing physical calculations themselves.

10. Proposed Source Structure

src/
├── app/
│   ├── App.tsx
│   ├── routes/
│   └── providers/
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── common/
│
├── features/
│   ├── dashboard/
│   ├── learning/
│   ├── lessons/
│   ├── laboratory/
│   ├── problem-solver/
│   ├── exercises/
│   ├── formula-sheet/
│   └── progress/
│
├── engines/
│   ├── core/
│   │   ├── units/
│   │   ├── math/
│   │   ├── constants/
│   │   └── types/
│   │
│   ├── physics/
│   │   ├── heat-transfer/
│   │   │   ├── conduction/
│   │   │   ├── convection/
│   │   │   └── radiation/
│   │   │
│   │   ├── mass-transfer/
│   │   │   ├── diffusion/
│   │   │   └── convection/
│   │   │
│   │   └── equations/
│   │
│   ├── solvers/
│   │   ├── analytical/
│   │   ├── numerical/
│   │   └── validation/
│   │
│   ├── problems/
│   └── visualization/
│
├── data/
│   ├── lessons/
│   ├── exercises/
│   ├── properties/
│   └── constants/
│
├── i18n/
│   ├── locales/
│   │   ├── fa/
│   │   └── en/
│   └── config/
│
├── hooks/
│
├── lib/
│   ├── storage/
│   ├── formatting/
│   └── utilities/
│
└── styles/

This structure represents the intended architecture, not a requirement to create every directory immediately.

Directories and modules should be introduced when actual implementation requires them.

11. MVP Scope

The initial version should include:

1. Dashboard
2. Learning
3. Laboratory
4. Problem Solver
5. Exercises
6. Formula Sheet

Initial persistence should use LocalStorage.

The MVP excludes:

- Backend services
- Online databases
- User authentication
- AI-powered features
- CFD
- Advanced multidime
[12/14/2026 8:52 PM] ALIREZA: nsional numerical simulation

These may be considered in future development phases.

12. Technology Stack

Current:

- React
- TypeScript
- Vite
- ESLint

Potential future additions, only when justified:

- React Router
- KaTeX
- Plotly.js
- Vitest
- Tailwind CSS

No additional dependencies should be introduced without a clear implementation need.

13. Development Strategy

Development should proceed incrementally:

1. Architecture
2. Design System
3. Application Shell
4. Scientific Core
5. First Learning Module
6. Heat Transfer Modules
7. Mass Transfer Modules
8. Problem Solver
9. Exercises and Progress
10. Further Scientific Extensions

Each stage should preserve the stability of previously implemented features.

14. Source of Scientific Truth

The primary reference for the initial Heat and Mass Transfer content is:

Fundamentals of Heat and Mass Transfer, 6th Edition, by Incropera, DeWitt, Bergman and Lavine.

Scientific equations, assumptions, and instructional material must be checked against reliable references.

The architecture document does not itself establish the validity of individual scientific models.

---

End of Architecture Specification