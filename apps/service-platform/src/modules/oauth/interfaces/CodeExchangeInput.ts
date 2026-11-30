import type { AuthorizationCodeRequest } from "../../../generated/interfaces/AuthorizationCodeRequest.ts";
import type { Application } from "./Application.ts";

/**
 * An authorization code to exchange for tokens.
 */
export interface CodeExchangeInput {
  /** The authenticated application. */
  readonly application: Application;
  /** The validated form body. */
  readonly body: AuthorizationCodeRequest;
}
