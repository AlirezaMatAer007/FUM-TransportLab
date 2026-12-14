FUM TransportLab — Project Instructions

1. Project Identity

FUM TransportLab is a university-level interactive web application for learning and exploring Transport Phenomena, with an initial focus on Heat and Mass Transfer.

The project is being developed in the context of the Materials Science and Metallurgy program at Ferdowsi University of Mashhad.

This is an educational and scientific application, not an industrial CFD or engineering-design platform.

Primary reference

Fundamentals of Heat and Mass Transfer, 6th Edition
Frank P. Incropera, David P. DeWitt, Theodore L. Bergman, Adrienne S. Lavine.

The textbook is an important reference, but scientific correctness must not be compromised by blindly reproducing simplified textbook expressions.

2. Current Technology Stack

The project currently uses:

- Node.js
- npm
- React
- TypeScript
- Vite
- ESLint

Current development environment:

- Node.js 22.x
- npm 10.x
- Windows
- Visual Studio Code

Additional libraries must only be introduced when justified by a concrete implementation requirement.

Potential future dependencies include:

- React Router
- Tailwind CSS
- KaTeX
- Plotly.js
- Vitest

Do not install all potential dependencies in advance.

3. Product Vision

The application should connect the following learning sequence:

1. Physical phenomenon
2. Control volume and coordinate system
3. Conservation principles
4. Governing differential equation
5. Assumptions and simplifications
6. Initial and boundary conditions
7. Analytical or numerical solution
8. Physical interpretation
9. Visualization and exercises

The user should understand not only the final equation but also where it comes from and under which conditions it is valid.

4. Scientific Scope

The initial content structure follows these 14 chapters:

1. Introduction
2. Introduction to Conduction
3. One-Dimensional, Steady-State Conduction
4. Two-Dimensional, Steady-State Conduction
5. Transient Conduction
6. Introduction to Convection
7. External Flow
8. Internal Flow
9. Free Convection
10. Boiling and Condensation
11. Heat Exchangers
12. Radiation Processes and Properties
13. Radiation Exchange Between Surfaces
14. Diffusion Mass Transfer

Core scientific topics include:

- Conservation of mass and energy
- Fourier's law
- Newton's law of cooling
- Stefan–Boltzmann law
- Fick's law
- Heat diffusion equation
- Species diffusion equation
- Cartesian, cylindrical and spherical coordinates
- Ordinary and partial differential equations
- Initial and boundary conditions
- Analytical solutions
- Numerical methods, including finite differences
- Temperature and concentration distributions

Do not attempt to implement the entire scientific scope in one development task.

5. Scientific Accuracy Rules

Scientific correctness is a primary requirement.

Every implemented physical model must clearly define:

- Governing equation
- Physical variables and their SI units
- Material properties
- Geometry and coordinate system
- Assumptions
- Initial conditions
- Boundary conditions
- Validity conditions
- Solution method
- Expected physical behavior

Never silently apply a simplified equation outside its assumptions.

For example, the standard heat diffusion equation with constant thermal conductivity must not be presented as universally valid for variable or anisotropic materials.

Additional requirements:

- Use SI units internally.
- Handle unit conversion explicitly at the user-interface boundary.
- Use absolute temperature in Kelvin in radiation calculations.
- Distinguish temperature differences from absolute temperatures.
- Check dimensional consistency.
- Avoid unexplained numerical constants.
- Never fabricate scientific references or validation results.

When a scientific question is uncertain, identify the uncertainty instead of inventing an answer.

6. Architecture Principles

Keep the application modular and maintain clear separation between:

- Application and routing
- User interface components
- Learning content
- Scientific and physical models
- Numerical solvers
- Problem and exercise logic
- Visuali
[12/14/2026 12:15 PM] ALIREZA: zation
- Data and persistence

The Physics Engine must be independent of React and presentation components.

Scientific calculations must not be embedded directly inside UI components.

Keep lesson content separate from calculation logic.

Lesson content should initially use maintainable TypeScript data modules. Consider MDX only when there is a concrete need.

Scientific derivations must be structured data, not merely a collection of LaTeX strings.

A derivation should be capable of representing:

1. Physical phenomenon
2. Control volume and coordinate system
3. Conservation law
4. Fundamental constitutive relations
5. Algebraic derivation steps
6. Assumptions introduced at each step
7. Initial and boundary conditions
8. Final governing equation
9. Solution method
10. Physical interpretation

Do not create unnecessary abstractions or an excessively complicated folder structure.

7. User Interface and Localization

The primary interface language is Persian.

Requirements:

- Support right-to-left layout.
- Preserve correct left-to-right presentation for equations, code, symbols and scientific expressions.
- Use Latin numerals consistently in equations, graphs and calculation inputs.
- Keep scientific terminology understandable and consistent.
- Avoid cluttered layouts.
- Prioritize usability for university students.

8. Collaboration and Responsibility Boundaries

The project uses three complementary assistants.

ChatGPT

Responsible for:

- Project planning
- Architecture decisions
- Technical specifications
- Scientific analysis and verification
- Detailed implementation prompts
- Reviewing implementation reports
- Defining acceptance criteria

Claude Free

May be used for:

- Drafting educational content
- Documentation
- Simple code review
- Small examples and exercises
- Preliminary analysis

Claude Code

Used selectively for tasks requiring:

- Direct repository access
- Multi-file implementation
- Complex code changes
- Dependency integration
- Build and test execution
- Debugging that requires access to the local environment

Claude Code must focus on implementation rather than repeatedly re-planning the entire project.

Do not independently expand the project scope.

9. Development Workflow

Every implementation task should follow this sequence:

1. Inspect the relevant existing files.
2. Understand the current implementation.
3. Identify the exact files that need modification.
4. Implement only the approved scope.
5. Run relevant tests.
6. Run TypeScript checks and production build when appropriate.
7. Report modified files and important decisions.
8. Report test and build results honestly.
9. Identify unresolved issues.
10. Wait for approval before moving to a substantially different task.

Do not claim that a test passed unless it was actually executed.

Do not overwrite user work or discard existing changes.

Do not make unrelated refactoring changes.

10. Git and Change Management

The repository is hosted at:

https://github.com/AlirezaMatAer007/FUM-TransportLab

The main branch is "main".

Rules:

- Never force-push.
- Never rewrite Git history without explicit approval.
- Never delete branches or commits without permission.
- Do not commit secrets, API keys, credentials or local environment files.
- Keep commits focused and meaningful.
- Do not automatically commit or push unless explicitly requested.
- Check Git status before modifying files.

11. Cost and Token Efficiency

The project has a limited API credit budget.

Therefore:

- Avoid unnecessary full-repository inspections.
- Inspect only relevant files whenever possible.
- Do not repeat already completed analysis.
- Do not produce excessively long explanations when a concise implementation report is sufficient.
- Avoid unnecessary dependency installation.
- Do not regenerate files that are already correct.
- Prefer small, verifiable tasks.
- Do not start a large implementation without a clear specification and acceptance criteria.

12. Explicitly Out of Scope for the Initial MVP

Unless explicitly approved, do not introduce:

- Backend infrastruct
[12/14/2026 12:15 PM] ALIREZA: ure
- User authentication
- Online databases
- AI-powered features
- Full CFD functionality
- Industrial engineering design capabilities
- Unnecessary cloud services
- Premature microservice architecture

Use LocalStorage for initial local progress persistence when required.

Hosting must remain provider-independent. Do not configure the application specifically for GitHub Pages unless explicitly requested.

13. Current Development Priority

The current priority is to establish a clean, reliable and maintainable development foundation.

Before implementing scientific features:

- Verify the existing project baseline.
- Review TypeScript configuration.
- Review ESLint configuration.
- Remove unnecessary starter-template content.
- Establish an appropriate test foundation.
- Establish clear architectural boundaries.
- Keep the application buildable throughout development.

Do not implement the complete Physics Engine during this foundation stage.

14. Definition of Done

A task is complete only when:

- The approved scope has been implemented.
- Existing functionality has not been unintentionally broken.
- Relevant tests have been executed.
- TypeScript checks pass where applicable.
- Production build succeeds where applicable.
- Scientific assumptions are documented when relevant.
- The implementation report accurately describes the changes.
- Remaining limitations are disclosed.

Final principle: Build FUM TransportLab incrementally. Scientific accuracy, maintainability, educational value and controlled development cost are more important than implementing many features quickly.