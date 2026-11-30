import type { RefreshTokenRequest } from "../../../generated/interfaces/RefreshTokenRequest.ts";
import type { Application } from "./Application.ts";

/**
 * A refresh token to exchange for new tokens.
 */
export interface RefreshInput {
  /** The authenticated application. */
  readonly application: Application;
  /** The validated form body. */
  readonly body: RefreshTokenRequest;
}
