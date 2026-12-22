import { and, eq, type SQL } from "drizzle-orm";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * The condition that joins a binding with the folder of its secret.
 *
 * @returns The condition.
 */
export function bindingFolderJoin(): SQL | undefined {
  return and(
    eq(secretsFolder.tenantId, secretsBinding.tenantId),
    eq(secretsFolder.id, secretsBinding.folderId),
  );
}
