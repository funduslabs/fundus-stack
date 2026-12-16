import { err, type IError, type IResult, ok } from "@fundusstack/core";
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
export function tableNamesOf(tables: PseudonymTables): IResult<TableNames, IError<"invalid_config">> {
  const schema = checkName("schema", tables.schema);
  if (!schema.isOk) return schema;
  const prefix = checkName("prefix", tables.prefix ?? "pseudonym");
  return prefix.isOk ? ok(namesOf(tables)) : prefix;
}

/** The table names of tables whose names `tableNamesOf` has checked. */
export function namesOf(tables: PseudonymTables): TableNames {
  const prefix = tables.prefix ?? "pseudonym";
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
export function checkName(field: string, name: string): IResult<void, IError<"invalid_config">> {
  if (NAME_PATTERN.test(name)) return ok(undefined);
  return err({ code: "invalid_config", detail: `${field} must match ${NAME_PATTERN}.` });
}
