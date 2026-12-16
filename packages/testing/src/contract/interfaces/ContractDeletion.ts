import type { FakePlatform } from "../../fakePlatform/interfaces/FakePlatform.ts";

/**
 * How the deletion feature fills the service with data of an organisation and
 * sees what is left of it. The feature counts the rows of every tenant table
 * of the service's `database` itself.
 */
export interface ContractDeletion {
  /** The fake platform the service talks to. */
  readonly platform: FakePlatform;
  /** Creates data of the tenant, in as many of the service's tables and stores as it can. */
  readonly createData: (tenantId: string) => Promise<void>;
  /** How much the service holds of the tenant outside its tenant tables, e.g. files; nothing by default. */
  readonly countOtherData?: (tenantId: string) => Promise<number>;
  /** Tenant tables whose rows stay on purpose; none by default. Name why next to it. */
  readonly keptTables?: readonly string[];
}
