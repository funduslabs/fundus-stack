import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** Arguments of `readPrincipalCandidates`. */
export interface IReadPrincipalCandidatesArgs {
  /** The kind of principals. */
  readonly type: IPrincipalReference["type"];
  /** The text their names contain; all of them without it. */
  readonly search: string | undefined;
  /** The cursor of the page; the first page without it. */
  readonly after: string | undefined;
  /** Aborts the request. */
  readonly signal: AbortSignal;
}
