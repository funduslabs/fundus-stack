import { Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { PanelEntry } from "../../../components/PanelEntry.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamEntries } from "../interfaces/ITeamEntries.ts";

/**
 * What a team has, by name, in the panel of a tag.
 *
 * @param props The entries and the state of the reads.
 * @returns The list, or its loading or read error.
 */
export function TeamEntries({ entries, more, isLoading, error, onRetry }: ITeamEntries): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  if (error !== null) return <InlineReadError error={error} onRetry={onRetry} />;
  if (isLoading) return <Spinner label={i18n.t("orgAccess.loading")} />;
  return (
    <ul className="-mx-2 -my-1.5 flex flex-col">
      {entries.map(({ id, ...entry }) => (
        <li key={id}>
          <PanelEntry {...entry} />
        </li>
      ))}
      {more > 0 && (
        <li className="px-2 py-1.5 text-sm text-fg-muted">{t("teamsEntriesMore", { count: more })}</li>
      )}
    </ul>
  );
}
