import type { getTableColumns, SQL } from "drizzle-orm";
import type { secretsBinding } from "../tables/secretsBinding.ts";

/** The columns of an `ISecretBinding`, with the place of the secret, from the tables the query joins. */
export type ISecretBindingColumns = ReturnType<typeof getTableColumns<typeof secretsBinding>> & {
  readonly folderPath: SQL<string>;
  readonly name: SQL<string>;
};
