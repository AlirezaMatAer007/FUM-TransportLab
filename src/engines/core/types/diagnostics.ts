/**
 * Language-independent diagnostics shared by all scientific engines.
 *
 * `code` is a stable machine-readable identifier; the presentation layer may use
 * it as an i18n lookup key. `message` is developer-facing English text only —
 * the engine never contains translated UI strings.
 */

export type DiagnosticSeverity = 'error' | 'warning' | 'info';

export type DiagnosticCategory =
  | 'invalid-input'
  | 'unsupported-model'
  | 'incompatible-boundary-conditions'
  | 'numerical-warning'
  | 'convergence-failure'
  | 'model-validity-warning'
  | 'approximation-warning';

export interface Diagnostic {
  /** Stable, language-independent identifier, e.g. `INPUT_NONPOSITIVE_THICKNESS`. */
  readonly code: string;
  readonly category: DiagnosticCategory;
  readonly severity: DiagnosticSeverity;
  /** English description with the offending values filled in. */
  readonly message: string;
  /** Dotted path of the offending input, e.g. `boundaries.left.convectionCoefficient`. */
  readonly field?: string;
  /** Machine-readable values behind the message. */
  readonly params?: Readonly<Record<string, number | string>>;
}
