import type { DemoAssertionInput } from "./DemoAssertionInput.ts";

/**
 * A JWT the service for demos asks for.
 */
export interface DemoTokenInput extends DemoAssertionInput {
  /** The `resource` of a JWT for itself; the installation when absent. */
  readonly resource?: string;
  /** The receiver; `platform` when absent. */
  readonly audience?: string;
}
