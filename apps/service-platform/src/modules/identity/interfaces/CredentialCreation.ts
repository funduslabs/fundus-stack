import type { CredentialRefusal } from "./CredentialRefusal.ts";
import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/**
 * The outcome of creating a credential inside its transaction.
 */
export type CredentialCreation =
  | { readonly kind: "created"; readonly credential: ServiceAccountCredential; readonly secret?: string }
  | CredentialRefusal;
