import type { JSX } from "react";
import type { ISourceDetailProps } from "../interfaces/ISourceDetailProps.ts";
import { SourceActions } from "./SourceActions.tsx";
import { SourceConnection } from "./SourceConnection.tsx";
import { SourceFacts } from "./SourceFacts.tsx";
import { SourceFolders } from "./SourceFolders.tsx";
import { SourceShell } from "./SourceShell.tsx";

/**
 * The page of a secret source: whether it answers, its facts and the folders it backs.
 *
 * @param props The source.
 * @returns The page.
 */
export function SourceOverview({ detail }: ISourceDetailProps): JSX.Element {
  const { id, attributes } = detail.source;
  return (
    <SourceShell title={attributes.name ?? id} actions={<SourceActions detail={detail} />}>
      <div className="flex flex-col gap-8">
        <SourceConnection detail={detail} />
        <SourceFacts detail={detail} />
        <SourceFolders detail={detail} />
      </div>
    </SourceShell>
  );
}
