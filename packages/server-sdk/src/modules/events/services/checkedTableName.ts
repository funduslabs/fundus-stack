import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/** A table name, optionally schema-qualified, that is safe to put into SQL text unquoted. */
const TABLE_NAME = /^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)?$/u;

/**
 * Checks that the outbox table name is a plain `<schema>.<table>` of
 * lower-case letters, digits and underscores, since it goes into the SQL text.
 *
 * @param table - The table name.
 * @returns The table name, or `invalid_config` for any other name.
 */
export function checkedTableName(table: string): IResult<string, IError<"invalid_config">> {
  if (TABLE_NAME.test(table)) return ok(table);
  return err({
    code: "invalid_config",
    detail: `The outbox table name ${table} is not a plain <schema>.<table>.`,
  });
}
