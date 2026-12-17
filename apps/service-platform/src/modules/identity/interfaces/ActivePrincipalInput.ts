import type { ExchangedJwtCredential } from "../../../interfaces/ExchangedJwtCredential.ts";
import type { ProductJwtCredential } from "../../../interfaces/ProductJwtCredential.ts";

/**
 * A user or service account a credential names, to be loaded as a principal.
 */
export interface ActivePrincipalInput {
  /** `user` or `service_account`. */
  readonly principalType: "user" | "service_account";
  /** Id of the user or service account. */
  readonly subjectId: string;
  /** The credential it authenticated with. */
  readonly credential: ProductJwtCredential | ExchangedJwtCredential;
}
