import type { getTableColumns } from "drizzle-orm";
import type { secretsFolder } from "../tables/secretsFolder.ts";
import type { secretsSource } from "../tables/secretsSource.ts";

/** The columns of an `ISecretFolder`, with the name of the source, which the query joins. */
export type ISecretFolderColumns = ReturnType<typeof getTableColumns<typeof secretsFolder>> & {
  readonly sourceName: typeof secretsSource.name;
};
