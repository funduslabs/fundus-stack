import type { ServiceAccountsCreateDocument } from "../../../generated/interfaces/ServiceAccountsCreateDocument.ts";

/**
 * A service account to create from the request document.
 */
export interface CreateServiceAccountInput {
  /** The validated request document. */
  readonly document: ServiceAccountsCreateDocument;
}
