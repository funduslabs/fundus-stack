import { DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretColumns } from "../hooks/useSecretColumns.tsx";
import { useSecretsText } from "../hooks/useSecretsText.ts";

/**
 * The folders and secrets of the open folder while it is read.
 *
 * @returns The table with placeholder rows.
 */
export function BrowserSkeleton(): JSX.Element {
  const t = useSecretsText();
  const columns = useSecretColumns(false);
  return <DataTable caption={t("loading")} columns={columns} rows={[]} getRowId={({ id }) => id} isLoading />;
}
