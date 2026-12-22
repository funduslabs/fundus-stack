import { type SQL, sql } from "drizzle-orm";
import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * The path in the store a bound secret is at: that of its folder and, for
 * one of a source, the path below. A source never backs the root folder.
 *
 * @returns The expression.
 */
export function boundPathColumn(): SQL<string> {
  return sql<string>`${secretsFolder.path} || coalesce(nullif(${secretsBinding.entryPath}, ${ROOT_PATH}), '')`;
}
