import type { Application } from "./Application.ts";
import type { ClientRequest } from "./ClientRequest.ts";

/**
 * An application's assertion to verify.
 */
export interface AssertionAuthenticationInput {
  /** The application the assertion names. */
  readonly application: Application;
  /** The signed assertion. */
  readonly assertion: string;
  /** The called endpoint. */
  readonly endpoint: ClientRequest["endpoint"];
}
