import type { IAuthorizationCodeRequest } from "./IAuthorizationCodeRequest.ts";
import type { IApplication } from "./IApplication.ts";

/**
 * An authorization code to exchange for tokens.
 */
export interface IExchangeAuthorizationCodeArgs {
  /** The authenticated application. */
  readonly application: IApplication;
  /** The validated form body. */
  readonly body: IAuthorizationCodeRequest;
}
