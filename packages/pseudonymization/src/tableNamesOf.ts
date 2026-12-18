import { type IError, type IResult, ok } from "@fundusstack/core";
import type { PseudonymTables } from "./interfaces/PseudonymTables.ts";
import type { TableNames } from "./interfaces/TableNames.ts";
import { checkName } from "./services/checkName.ts";
import { namesOf } from "./services/namesOf.ts";

/** The table names for a schema and prefix; a name outside `[a-z][a-z0-9_]*` is `invalid_config`. */
export function tableNamesOf(tables: PseudonymTables): IResult<TableNames, IError<"invalid_config">> {
  const schema = checkName("schema", tables.schema);
  if (!schema.isOk) return schema;
  const prefix = checkName("prefix", tables.prefix ?? "pseudonym");
  return prefix.isOk ? ok(namesOf(tables)) : prefix;
}
