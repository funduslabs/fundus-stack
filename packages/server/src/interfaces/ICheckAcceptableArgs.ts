import type { IResponseDefinition } from "./IResponseDefinition.ts";

/**
 * What {@link assertAcceptable} needs.
 */
export interface ICheckAcceptableArgs {
  /** The `Accept` header of the request, if any. */
  readonly accept: string | null;
  /** The documented responses of the operation, keyed by status code. */
  readonly responses: Readonly<Record<string, IResponseDefinition>>;
}
