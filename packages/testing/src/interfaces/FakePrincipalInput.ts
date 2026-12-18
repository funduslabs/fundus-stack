import type { FakePrincipalType } from "./FakePrincipalType.ts";

/**
 * Input of `addPrincipal`.
 */
export interface FakePrincipalInput {
  /** The organisation the principal belongs to. */
  readonly tenantId: string;
  /** User or service account. */
  readonly type: FakePrincipalType;
}
