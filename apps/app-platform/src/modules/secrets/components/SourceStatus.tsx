import { Badge, SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { SOURCE_STATE_TONES } from "../constants/SOURCE_STATE_TONES.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceState } from "../hooks/useSourceState.ts";
import type { ISourceStatusProps } from "../interfaces/ISourceStatusProps.ts";

/**
 * Whether a secret source answers, asked when the page shows it.
 *
 * @param props The id of the source.
 * @returns The badge.
 */
export function SourceStatus({ sourceId }: ISourceStatusProps): JSX.Element {
  const t = useSecretsText();
  const { data, isLoading } = useSourceState(sourceId);
  if (isLoading) return <SkeletonValue shape="badge" />;
  if (data === undefined) return <Badge>{t.fixed("sourceState_unknown")}</Badge>;
  return (
    <Badge tone={SOURCE_STATE_TONES[data.status]} hasDot>
      {t.fixed(`sourceState_${data.status}`)}
    </Badge>
  );
}
