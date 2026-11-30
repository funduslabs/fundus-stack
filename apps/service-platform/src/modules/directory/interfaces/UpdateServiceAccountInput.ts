import type { ServiceAccountsUpdateDocument } from "../../../generated/interfaces/ServiceAccountsUpdateDocument.ts";

/**
 * A change of a service account from the request document.
 */
export interface UpdateServiceAccountInput {
  /** Id of the service account of the path. */
  readonly serviceAccountId: string;
  /** The validated request document. */
  readonly document: ServiceAccountsUpdateDocument;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
