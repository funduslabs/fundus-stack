import type { ResponseDefinition } from "../../interfaces/ResponseDefinition.ts";

/**
 * What {@link assertAcceptable} needs.
 */
export interface AcceptCheckInput {
  /** The `Accept` header of the request, if any. */
  readonly accept: string | null;
  /** The documented responses of the operation, keyed by status code. */
  readonly responses: Readonly<Record<string, ResponseDefinition>>;
}
