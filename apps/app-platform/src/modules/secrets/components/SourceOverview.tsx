import type { JSX } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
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
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectSecretSources);
  const { id, attributes } = detail.source;
  return (
    <SourceShell title={attributes.name ?? id} actions={<SourceActions detail={detail} />}>
      <FeatureOffNotice feature={PLATFORM_FEATURES.connectSecretSources} />
      <div className="flex flex-col gap-8">
        {!isOff && <SourceConnection detail={detail} />}
        <SourceFacts detail={detail} />
        <SourceFolders detail={detail} />
      </div>
    </SourceShell>
  );
}
