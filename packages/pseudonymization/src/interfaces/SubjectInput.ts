import type { PseudonymSql } from "./PseudonymSql.ts";

/** A user of a tenant, inside the product's tenant transaction. */
export interface SubjectInput {
  /** The product's tenant transaction. */
  readonly sql: PseudonymSql;
  /** The tenant, from the verified JWT or platform event. */
  readonly tenantId: string;
  /** The user id (`sub` of the platform JWT, `data.userId` of `platform.user.deleted`). */
  readonly userId: string;
}
