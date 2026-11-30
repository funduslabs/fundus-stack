import type { ProductJwtCredential } from "./ProductJwtCredential.ts";
import type { TokenCredential } from "./TokenCredential.ts";

/**
 * A user or service account a credential names, to be loaded as a principal.
 */
export interface ActivePrincipalInput {
  /** `user` or `service_account`. */
  readonly principalType: "user" | "service_account";
  /** Id of the user or service account. */
  readonly subjectId: string;
  /** The credential it authenticated with. */
  readonly credential: TokenCredential | ProductJwtCredential;
}
