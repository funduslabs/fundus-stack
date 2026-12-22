import { and, eq, type SQL } from "drizzle-orm";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * The condition that joins a secret with its folder.
 *
 * @returns The condition.
 */
export function secretFolderJoin(): SQL | undefined {
  return and(
    eq(secretsFolder.tenantId, secretsSecret.tenantId),
    eq(secretsFolder.id, secretsSecret.folderId),
  );
}
