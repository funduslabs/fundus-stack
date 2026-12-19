import type { IAuthenticateServiceAccountClientArgs } from "./IAuthenticateServiceAccountClientArgs.ts";
import type { IPresentedClient } from "./IPresentedClient.ts";
import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/** What `matchingCredentialOf` compares. */
export interface IMatchingCredentialOfArgs {
  readonly presented: IPresentedClient;
  readonly account: IAuthenticateServiceAccountClientArgs["account"];
  readonly credentials: readonly IServiceAccountCredential[];
}
