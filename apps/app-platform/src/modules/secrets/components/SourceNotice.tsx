import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IOpenFolderProps } from "../interfaces/IOpenFolderProps.ts";

/**
 * Says that a secret source holds the open folder: read-only, and not
 * covered by the search.
 *
 * @param props The open folder.
 * @returns The notice; nothing for a folder of the internal store.
 */
export function SourceNotice({ open }: IOpenFolderProps): JSX.Element | null {
  const t = useSecretsText();
  if (open.entryPath === undefined) return null;
  return (
    <Alert tone="external" title={t("sourceNotice", { source: open.folder?.attributes.sourceName ?? "" })}>
      {t.fixed("sourceNoticeDescription")}
    </Alert>
  );
}
