import type { IServiceAccountsCreateDocument } from "./IServiceAccountsCreateDocument.ts";

/**
 * A service account to create from the request document.
 */
export interface ICreateServiceAccountArgs {
  /** The validated request document. */
  readonly document: IServiceAccountsCreateDocument;
}
