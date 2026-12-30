import {
  Field,
  FieldSkeleton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretSources } from "../hooks/useSecretSources.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ICreateFolderFormPartProps } from "../interfaces/ICreateFolderFormPartProps.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { SourcePathBrowser } from "./SourcePathBrowser.tsx";

/**
 * Which secret source backs a new folder, and from which path on, navigated live.
 *
 * @param props The state of the form.
 * @returns The fields, or that there is no source.
 */
export function SourceFields({ form }: ICreateFolderFormPartProps): JSX.Element {
  const t = useSecretsText();
  const sources = useSecretSources();
  const { sourceId, sourcePath } = form.draft;
  function handleRetry(): void {
    void sources.refetch();
  }
  if (sources.isError) return <LoadFailedAlert error={sources.error} onRetry={handleRetry} />;
  if (sources.data === undefined) return <FieldSkeleton label={t.fixed("createFolderSource")} />;
  if (sources.data.length === 0) return <Text tone="muted">{t.fixed("createFolderNoSources")}</Text>;
  function handleSourceChange(id: string): void {
    form.change({ sourceId: id, sourcePath: "/" });
  }
  function handlePathChange(path: string): void {
    form.change({ sourcePath: path });
  }
  return (
    <>
      <Field label={t.fixed("createFolderSource")} problem={form.sourceProblem} required>
        <Select value={sourceId} onValueChange={handleSourceChange}>
          <SelectTrigger>
            <SelectValue placeholder={t.fixed("createFolderSourcePlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            {sources.data.map(({ id, attributes }) => (
              <SelectItem key={id} value={id}>
                {attributes.name ?? attributes.slug ?? id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {sourceId !== "" && (
        <SourcePathBrowser sourceId={sourceId} path={sourcePath} onPathChange={handlePathChange} />
      )}
    </>
  );
}
