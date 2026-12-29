import { Alert, Button, Card, CardContent, CardHeader, Text } from "@fundusstack/module-sdk/components";
import { PlugZap } from "lucide-react";
import type { JSX } from "react";
import { useFormatTime } from "../hooks/useFormatTime.ts";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { useSourceState } from "../hooks/useSourceState.ts";
import type { ISourceDetailProps } from "../interfaces/ISourceDetailProps.ts";
import { SourceStatus } from "./SourceStatus.tsx";

/**
 * Whether a secret source answers the platform and with which version of the
 * contract, with "Test connection" to ask it again.
 *
 * @param props The source.
 * @returns The card.
 */
export function SourceConnection({ detail }: ISourceDetailProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const formatTime = useFormatTime();
  const { id } = detail.source;
  const { data, error, isFetching, dataUpdatedAt, refetch } = useSourceState(id);
  function handleTest(): void {
    void refetch();
  }
  const button = (
    <Button isLoading={isFetching} onClick={handleTest}>
      <PlugZap aria-hidden /> {t.fixed("sourceTest")}
    </Button>
  );
  return (
    <Card>
      <CardHeader titleAs="h2" title={t.fixed("sourceConnection")} actions={button} />
      <CardContent className="flex flex-col items-start gap-3">
        <output>
          <SourceStatus sourceId={id} />
        </output>
        {data !== undefined && <Text>{t.fixed(`sourceStateHint_${data.status}`)}</Text>}
        {data !== undefined && (
          <Text size="sm" tone="muted">
            {t("sourceTestedAt", { time: formatTime(dataUpdatedAt) })}
            {data.contractVersion !== undefined &&
              ` · ${t("sourceContract", { version: data.contractVersion })}`}
          </Text>
        )}
        {error !== null && <Alert tone="danger">{describe(error)}</Alert>}
      </CardContent>
    </Card>
  );
}
