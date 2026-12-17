import type { PlatformFetch } from "@fundusstack/module-sdk";

/** A change of the organisation and the toast that confirms it. */
export interface IUseOrganizationWriteArgs<TInput, TResult> {
  /** Sends the change. */
  readonly write: (fetch: PlatformFetch, input: TInput) => Promise<TResult>;
  /** The queries it makes stale (`CHANGES`). */
  readonly changes: readonly (readonly string[])[];
  /** The confirmation; none when the page shows the result itself. */
  readonly success?: (input: TInput) => string;
  /** Runs before anything is read again, e.g. leaving the page of a deleted resource. */
  readonly done?: (result: TResult, input: TInput) => void;
}
