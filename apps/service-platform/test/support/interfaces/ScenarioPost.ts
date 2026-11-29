import type { ScenarioSignInInput } from "./ScenarioSignInInput.ts";

/**
 * A JSON:API `POST` of a sign-in step and the status it needs.
 */
export interface ScenarioPost extends ScenarioSignInInput {
  /** Path; `{name}` is replaced by a remembered value. */
  readonly path: string;
  /** The body, sent as JSON. */
  readonly body: unknown;
  /** The status the step needs. */
  readonly status: number;
}
