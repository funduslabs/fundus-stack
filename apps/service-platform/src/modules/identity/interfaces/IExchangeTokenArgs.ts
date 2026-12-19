import type { ITokenExchangeRequest } from "./ITokenExchangeRequest.ts";

/**
 * A token exchange request of the token endpoint.
 */
export interface IExchangeTokenArgs {
  /** The validated form body. */
  readonly body: ITokenExchangeRequest;
}
