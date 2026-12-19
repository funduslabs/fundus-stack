import type { IAuthenticateServiceAccountClientArgs } from "./IAuthenticateServiceAccountClientArgs.ts";
import type { IPresentedClient } from "./IPresentedClient.ts";
import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/** What `matchingCredentialOf` compares. */
export interface IMatchingCredentialOfArgs {
  /** The client authentication the request presented. */
  readonly presented: IPresentedClient;
  /** The service account the request names as its client. */
  readonly account: IAuthenticateServiceAccountClientArgs["account"];
  /** The open credentials of the account, searched for the one that matches. */
  readonly credentials: readonly IServiceAccountCredential[];
}
