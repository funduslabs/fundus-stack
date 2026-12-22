import { and, eq, type SQL } from "drizzle-orm";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSource } from "../tables/secretsSource.ts";

/**
 * The condition that joins a folder with the source that backs it, if any.
 *
 * @returns The condition.
 */
export function folderSourceJoin(): SQL | undefined {
  return and(
    eq(secretsSource.tenantId, secretsFolder.tenantId),
    eq(secretsSource.id, secretsFolder.sourceId),
  );
}
