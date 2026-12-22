import type { ISecretSourceProblem } from "./ISecretSourceProblem.ts";

/** What the platform read, where a secret source may be behind it. */
export interface ISourceAnswer<TItem> {
  /** What was found; nothing when the source has a problem. */
  readonly items: readonly TItem[];
  /** Why the source gives nothing; absent when it answered. */
  readonly problem?: ISecretSourceProblem;
}
