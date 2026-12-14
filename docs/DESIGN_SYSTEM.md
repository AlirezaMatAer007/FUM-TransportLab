[12/14/2026 10:01 PM] ALIREZA: FUM TransportLab — Design System

Document: Visual Design Specification
Status: Approved — Initial Design Direction
Design Direction: Modern Engineering Laboratory
Visual Identity: Modern Teal–Slate
Interface Languages: Persian and English

---

1. Design Philosophy

FUM TransportLab uses a modern, minimal engineering workspace design.

The interface should resemble contemporary scientific and engineering software rather than a conventional educational website.

Core principles:

- Clean scientific workspace
- Minimal visual noise
- High information density without clutter
- Precise data presentation
- Consistent scientific visualization
- Subtle engineering-inspired visual details
- Functional rather than decorative graphics

The interface must prioritize readability, scientific accuracy, and usability.

2. Visual Style

2.1. Cards and Panels

- White surfaces.
- Thin 1px borders.
- Border color: "#E2E8F0".
- No heavy shadows.
- Subtle corner rounding, generally 8–12px.
- Clear separation between content sections.
- Consistent internal spacing.

2.2. Backgrounds

Main canvas:

"#F8FAFC"

Card and panel surfaces:

"#FFFFFF"

The laboratory and simulation workspace may use a subtle dot-grid background.

The dot grid must remain low contrast and must not interfere with charts, labels, or scientific diagrams.

It should not be applied globally.

2.3. Data Presentation

Numerical values should use tabular numerals wherever appropriate.

CSS:

font-variant-numeric: tabular-nums;

This prevents visual shifting when numerical values change dynamically, particularly in sliders, simulation controls, and result panels.

3. Color System

3.1. Core Colors

Token| Color| Hex
Canvas| Main background| "#F8FAFC"
Surface| Cards and panels| "#FFFFFF"
Border| Subtle borders| "#E2E8F0"
Primary| Deep petroleum teal| "#0F4C5C"
Accent| Technical teal| "#0D9488"
Ink| Primary text| "#0F172A"
Muted| Secondary text| "#475569"
Warning| Model limitations and warnings| "#D97706"

3.2. Color Usage

Primary:

- Main navigation emphasis
- Important headings
- Primary interface actions

Accent:

- Active tabs
- Sliders
- Interactive controls
- Selected states
- Highlights in equation derivations

Warning:

- Model validity warnings
- Out-of-range empirical correlations
- Numerical limitations
- Important scientific cautions

Warnings must include explanatory text or symbols. Color alone must not communicate critical information.

3.3. Scientific Visualization Colors

The initial temperature visualization palette uses:

- Cold endpoint: "#2563EB"
- Hot endpoint: "#EF4444"

The visualization system may interpolate between these endpoints.

Colorbars, units, numerical scales, and legends must accompany scientific plots where applicable.

The palette must not be confused with the interface accent color.

Scientific visualizations should consider accessibility and avoid relying on color alone to communicate physical values.

4. Typography

4.1. Font Families

Persian:

"Vazirmatn"

English and numerical data:

"Inter"

Mathematical notation:

"KaTeX"

4.2. Typography Rules

- Persian interfaces use RTL layout.
- English interfaces use LTR layout.
- Mathematical notation must remain language-independent.
- Scientific symbols must preserve their conventional notation.
- Numerical values should use tabular numerals.
- Units must remain clearly distinguishable from values.
- Long technical content must remain readable.

Font loading and licensing must be handled explicitly during implementation.

5. Layout and Spacing

The interface should use a consistent spacing system.

Recommended base spacing unit:

4px.

Suggested spacing scale:

- 4px
- 8px
- 12px
- 16px
- 24px
- 32px
- 48px
- 64px

Use consistent alignment and predictable panel dimensions.

The simulation workspace should prioritize useful working area for controls, diagrams, and charts.

6. Scientific Graphics

Decorative stock photography should not be used as a substitute for scientific graphics.

Preferred visual assets:

- Custom SVG diagrams
- Technical schematics
- Physical geometry illustrations
-
[12/14/2026 10:01 PM] ALIREZA: Coordinate systems
- Heat and mass flux arrows
- Boundary-condition diagrams
- Scientific plots
- Minimal vector icons

6.1. Interactive Scientific Diagrams

The system should eventually support diagrams that respond to scientific assumptions and user selections.

Example:

A differential control-volume diagram may show:

- Geometry and dimensions
- Coordinate directions
- Incoming and outgoing fluxes
- Heat generation
- Relevant boundary interactions

When a simplifying assumption is activated, the corresponding terms and diagram elements should update consistently.

The diagram must represent the actual physical model and its assumptions.

7. Icons

Icons should be minimal, vector-based, and consistent.

Preferred characteristics:

- SVG-based
- Consistent stroke weight
- Clear silhouettes
- No unnecessary decoration
- Scientifically meaningful where applicable

Chapter icons should represent the physical phenomenon being studied.

8. Scientific Charts

Charts should prioritize scientific readability.

Requirements:

- Clearly labeled axes
- Explicit units
- Appropriate scales
- Legends when multiple datasets are shown
- Colorbars for continuous physical fields when needed
- Consistent visual language
- Responsive behavior
- Appropriate treatment of numerical precision

Temperature profiles should use the designated thermal palette.

Other scientific quantities may use separate palettes when appropriate.

9. Interaction Design

Interactive elements should be visually precise and predictable.

Requirements:

- Clear active, inactive, disabled, and hover states
- Consistent sliders and numerical inputs
- Immediate feedback for valid parameter changes
- Explicit validation errors
- Visible scientific warnings
- No unnecessary animations

Animations should support understanding rather than decoration.

10. Internationalization and Directionality

The application must support Persian and English.

Persian:

- RTL
- Vazirmatn
- Appropriate alignment and navigation direction

English:

- LTR
- Inter
- Conventional technical layout

Changing language must not modify scientific values, equations, or computational results.

Direction-sensitive layouts should use logical CSS properties wherever possible.

11. Accessibility and Scientific Clarity

- Do not communicate important information through color alone.
- Maintain readable contrast.
- Provide visible focus states.
- Preserve keyboard accessibility.
- Use labels and units for numerical controls.
- Avoid excessive motion.
- Ensure scientific diagrams remain understandable at different screen sizes.

12. Implementation Boundaries

This document defines the visual direction and design rules.

It does not require immediate implementation of every component or visualization.

Implementation should proceed incrementally.

No additional design or visualization dependency should be installed without a clear implementation need.

---

End of Design System Specification