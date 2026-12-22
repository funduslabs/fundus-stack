import type { getTableColumns } from "drizzle-orm";
import type { secretsBinding } from "../tables/secretsBinding.ts";
import type { secretsFolder } from "../tables/secretsFolder.ts";
import type { secretsSecret } from "../tables/secretsSecret.ts";

/** The columns of an `ISecretBinding`, with those of the folder and the secret the query joins. */
export type ISecretBindingColumns = ReturnType<typeof getTableColumns<typeof secretsBinding>> & {
  readonly folderPath: typeof secretsFolder.path;
  readonly name: typeof secretsSecret.name;
};
