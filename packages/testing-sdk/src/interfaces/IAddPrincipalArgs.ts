import type { IFakePrincipalType } from "./IFakePrincipalType.ts";

/**
 * Input of `addPrincipal`.
 */
export interface IAddPrincipalArgs {
  /** The organisation the principal belongs to. */
  readonly tenantId: string;
  /** User or service account. */
  readonly type: IFakePrincipalType;
}
