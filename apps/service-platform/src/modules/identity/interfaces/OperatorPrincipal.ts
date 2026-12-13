import type { SessionCredential } from "./SessionCredential.ts";

/**
 * An operator of the installation (an address in `platform.operators`),
 * on the operator address. Belongs to no tenant.
 */
export interface OperatorPrincipal {
  /** Kind of principal. */
  readonly type: "operator";
  /** Stable id derived from the address, `opr_…`. */
  readonly id: string;
  /** The operator's mail address. */
  readonly email: string;
  /** How the request was authenticated. */
  readonly credential: SessionCredential;
}
