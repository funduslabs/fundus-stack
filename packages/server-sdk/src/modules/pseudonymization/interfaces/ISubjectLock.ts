import type { IPseudonymSql } from "./IPseudonymSql.ts";

/** The subject lock to take, inside the product's tenant transaction. */
export interface ISubjectLock {
  /** The product's tenant transaction. */
  readonly sql: IPseudonymSql;
  /** The lock scope of the product's tables. */
  readonly scope: string;
  /** The tenant. */
  readonly tenantId: string;
  /** The subject's `lookup` under the current key version. */
  readonly lookup: string;
  /** Whether others may hold the lock `shared` at the same time; `exclusive` by default. */
  readonly mode?: "shared" | "exclusive";
}
