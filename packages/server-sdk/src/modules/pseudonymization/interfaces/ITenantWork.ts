import type { IPseudonymSql } from "./IPseudonymSql.ts";

/** Work on one tenant inside the product's tenant transaction. */
export interface ITenantWork {
  /** The product's tenant transaction. */
  readonly sql: IPseudonymSql;
  /** The tenant. */
  readonly tenantId: string;
}
