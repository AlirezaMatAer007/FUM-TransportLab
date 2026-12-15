import type { Diagnostic } from './diagnostics';

/**
 * Result strategy for every solver in the engine.
 *
 * Invalid or unsolvable input NEVER throws and NEVER yields a partial or
 * fabricated result:
 * - `solved`   — `result` is present; `diagnostics` holds warnings/info only.
 * - `rejected` — the problem as posed is invalid or not well-posed; no result.
 * - `failed`   — the problem was accepted but the computation produced an
 *                unusable outcome (e.g. non-finite values); no result.
 */
export type SolveOutcome<TResult> =
  | {
      readonly status: 'solved';
      readonly result: TResult;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly status: 'rejected' | 'failed';
      readonly diagnostics: readonly Diagnostic[];
    };
