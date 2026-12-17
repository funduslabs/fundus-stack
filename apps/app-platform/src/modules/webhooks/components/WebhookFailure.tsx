import { FundusError } from "@fundusstack/core";
import { EmptyState } from "@fundusstack/ui";
import { Webhook } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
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
  const { i18n } = useHost();
  const isMissing = error instanceof FundusError && error.code === "not_found";
  return (
    <WebhookShell current={subscriptionId} title={i18n.t("webhooks.title")}>
      {isMissing ? (
        <EmptyState icon={<Webhook />} title={i18n.t("webhooks.detail.notFound")} />
      ) : (
        <LoadFailedAlert title={i18n.t("webhooks.loadFailed")} error={error} onRetry={onRetry} />
      )}
    </WebhookShell>
  );
}
