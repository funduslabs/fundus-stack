import { FundusError } from "@fundusstack/core";
import type { PseudonymTables } from "./interfaces/PseudonymTables.ts";

/** A schema, prefix or role name that is safe inside double quotes. */
const NAME_PATTERN = /^[a-z][a-z0-9_]{0,40}$/u;

/** The quoted, schema-qualified names of every table. */
export interface TableNames {
  readonly mapping: string;
  readonly key: string;
  readonly reidentification: string;
  readonly erasure: string;
  readonly tenantKey: string;
  /** `<schema>.<prefix>`, unquoted: separates the subject locks of two mappings in one database. */
  readonly lockScope: string;
}

/** The table names for a schema and prefix; a name outside `[a-z][a-z0-9_]*` is `invalid_config`. */
export function tableNamesOf(tables: PseudonymTables): TableNames {
  const prefix = tables.prefix ?? "pseudonym";
  checkName("schema", tables.schema);
  checkName("prefix", prefix);
  const nameOf = (table: string): string => `"${tables.schema}"."${prefix}_${table}"`;
  return {
    mapping: nameOf("mapping"),
    key: nameOf("key"),
    reidentification: nameOf("reidentification"),
    erasure: nameOf("erasure"),
    tenantKey: nameOf("tenant_key"),
    lockScope: `${tables.schema}.${prefix}`,
  };
}

/** Throws `invalid_config` unless the name is lowercase letters, digits and `_`, starting with a letter. */
export function checkName(field: string, name: string): void {
  if (!NAME_PATTERN.test(name)) {
    throw new FundusError("invalid_config", `${field} must match ${NAME_PATTERN}.`, { details: { field } });
  }
}
