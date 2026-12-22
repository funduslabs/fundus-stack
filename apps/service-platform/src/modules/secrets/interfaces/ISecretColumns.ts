import type { getTableColumns } from "drizzle-orm";
import type { secretsFolder } from "../tables/secretsFolder.ts";
import type { secretsSecret } from "../tables/secretsSecret.ts";

/** The columns of an `ISecret`: all but the ciphertexts, with the path of the folder, which the query joins. */
export type ISecretColumns = Omit<
  ReturnType<typeof getTableColumns<typeof secretsSecret>>,
  "value" | "dataKey"
> & { readonly folderPath: typeof secretsFolder.path };
