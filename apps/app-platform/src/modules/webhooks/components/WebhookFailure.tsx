import { FundusError } from "@fundusstack/platform-sdk/core";
import { EmptyState } from "@fundusstack/module-sdk/components";
import { Webhook } from "lucide-react";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookFailureProps } from "../interfaces/IWebhookFailureProps.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { WebhookShell } from "./WebhookShell.tsx";

/**
 * The page of a subscription that could not be read: missing, or failed
 * with a way to try again.
 *
 * @param props The subscription's id, the error and what tries again.
 * @returns The page.
 */
export function WebhookFailure({ subscriptionId, error, onRetry }: IWebhookFailureProps): JSX.Element {
  const t = useWebhooksText();
  const isMissing = error instanceof FundusError && error.code === "not_found";
  return (
    <WebhookShell current={subscriptionId} title={t("title")}>
      {isMissing ? (
        <EmptyState icon={<Webhook />} title={t("detailNotFound")} />
      ) : (
        <LoadFailedAlert title={t("loadFailed")} error={error} onRetry={onRetry} />
      )}
    </WebhookShell>
  );
}
