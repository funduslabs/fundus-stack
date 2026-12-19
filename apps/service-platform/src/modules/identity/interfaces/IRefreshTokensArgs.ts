import type { IRefreshTokenRequest } from "./IRefreshTokenRequest.ts";
import type { IApplication } from "./IApplication.ts";

/**
 * A refresh token to exchange for new tokens.
 */
export interface IRefreshTokensArgs {
  /** The authenticated application. */
  readonly application: IApplication;
  /** The validated form body. */
  readonly body: IRefreshTokenRequest;
}
