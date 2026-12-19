import type { IFakePrincipalType } from "./IFakePrincipalType.ts";

/**
 * A user or service account of the fake platform.
 */
export interface IFakePrincipal {
  /** The principal id, `sub` of its JWTs. */
  readonly id: string;
  /** User or service account. */
  readonly type: IFakePrincipalType;
  /** Its organisation. */
  readonly tenantId: string;
  /** An opaque token the proxy accepts as `Authorization: Bearer`. */
  readonly token: string;
}
