import { Fieldset, Text } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourcePathBrowserProps } from "../interfaces/ISourcePathBrowserProps.ts";
import { SourcePathBreadcrumb } from "./SourcePathBreadcrumb.tsx";
import { SourcePathEntries } from "./SourcePathEntries.tsx";

/**
 * The paths of a secret source, one level at a time, as it answers now. The
 * open path is the one the new folder stands for.
 *
 * @param props The source, the open path and what opens another one.
 * @returns The path and the entries at it.
 */
export function SourcePathBrowser(props: ISourcePathBrowserProps): JSX.Element {
  const t = useSecretsText();
  return (
    <Fieldset legend={t.fixed("createFolderSourcePath")}>
      <div className="rounded-md border border-border">
        <div className="rule-b px-4 py-2">
          <SourcePathBreadcrumb {...props} />
        </div>
        <SourcePathEntries {...props} />
      </div>
      <Text size="sm" tone="muted">
        {t.fixed("createFolderSourcePathHint")}
      </Text>
    </Fieldset>
  );
}
