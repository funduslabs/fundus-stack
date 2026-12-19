import type { IServiceAccountsUpdateDocument } from "./IServiceAccountsUpdateDocument.ts";

/**
 * A change of a service account from the request document.
 */
export interface IUpdateServiceAccountArgs {
  /** Id of the service account of the path. */
  readonly serviceAccountId: string;
  /** The validated request document. */
  readonly document: IServiceAccountsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
