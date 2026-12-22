import { or, sql, type SQL } from "drizzle-orm";
import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * The condition that a folder is the one at a path or below it.
 *
 * @param path - The path.
 * @returns The condition; none for the root, below which everything is.
 */
export function isBelowPath(path: string): SQL | undefined {
  if (path === ROOT_PATH) return undefined;
  return or(sql`${secretsFolder.path} = ${path}`, sql`starts_with(${secretsFolder.path}, ${`${path}/`})`);
}
