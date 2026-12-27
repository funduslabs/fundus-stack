import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPseudonymTables } from "../interfaces/IPseudonymTables.ts";
import type { ITableNames } from "../interfaces/ITableNames.ts";
import { checkName } from "./checkName.ts";
import { namesOf } from "./namesOf.ts";

/**
 * The table names for a schema and prefix; a name outside `[a-z][a-z0-9_]*` is `invalid_config`.
 *
 * @param tables - The schema and the optional prefix.
 * @returns The quoted table names, or `invalid_config`.
 */
export function tableNamesOf(tables: IPseudonymTables): IResult<ITableNames, IError<"invalid_config">> {
  const schema = checkName("schema", tables.schema);
  if (!schema.isOk) return schema;
  const prefix = checkName("prefix", tables.prefix ?? "pseudonym");
  return prefix.isOk ? ok(namesOf(tables)) : prefix;
}
