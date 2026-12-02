import type { PseudonymSql } from "./PseudonymSql.ts";

/** Work on one tenant inside the product's tenant transaction. */
export interface TenantWorkInput {
  /** The product's tenant transaction. */
  readonly sql: PseudonymSql;
  /** The tenant. */
  readonly tenantId: string;
}
