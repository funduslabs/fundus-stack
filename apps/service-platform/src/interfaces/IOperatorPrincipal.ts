import type { IExchangedJwtCredential } from "./IExchangedJwtCredential.ts";
import type { ISessionCredential } from "./ISessionCredential.ts";

/**
 * An operator of the installation (an address in `platform.operators`),
 * on the operator address. Belongs to no tenant.
 */
export interface IOperatorPrincipal {
  /** Kind of principal. */
  readonly type: "operator";
  /** Stable id derived from the address. */
  readonly id: string;
  /** The operator's mail address. */
  readonly email: string;
  /** How the request was authenticated: the operator session, or the JWT the gateway got for it. */
  readonly credential: ISessionCredential | IExchangedJwtCredential;
}
