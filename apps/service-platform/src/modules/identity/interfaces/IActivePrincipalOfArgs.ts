import type { IExchangedJwtCredential } from "../../../interfaces/IExchangedJwtCredential.ts";
import type { IProductJwtCredential } from "../../../interfaces/IProductJwtCredential.ts";

/**
 * A user or service account a credential names, to be loaded as a principal.
 */
export interface IActivePrincipalOfArgs {
  /** `user` or `service_account`. */
  readonly principalType: "user" | "service_account";
  /** Id of the user or service account. */
  readonly subjectId: string;
  /** The credential it authenticated with. */
  readonly credential: IProductJwtCredential | IExchangedJwtCredential;
}
