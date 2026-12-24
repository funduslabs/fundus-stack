import type { JSX } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { DeliveryLog } from "./DeliveryLog.tsx";
import type { IWebhookOverviewProps } from "../interfaces/IWebhookOverviewProps.ts";
import { WebhookActions } from "./WebhookActions.tsx";
import { WebhookConfirmDialog } from "./WebhookConfirmDialog.tsx";
import { WebhookDisabledNotice } from "./WebhookDisabledNotice.tsx";
import { WebhookShell } from "./WebhookShell.tsx";
import { WebhookSummary } from "./WebhookSummary.tsx";
import { useSetWebhookStatus } from "../hooks/useSetWebhookStatus.ts";
import { useWebhookChange } from "../hooks/useWebhookChange.ts";
import { useWebhookConfirmation } from "../hooks/useWebhookConfirmation.ts";

/**
 * A subscription as read: its actions, why it is disabled, its summary
 * and its delivery log, and the confirmation of a rotation or deletion.
 *
 * @param props The subscription, the rotate button and what shows a new secret.
 * @returns The page.
 */
export function WebhookOverview({
  subscription,
  rotateButton,
  onSecret,
}: IWebhookOverviewProps): JSX.Element {
  const change = useWebhookChange(subscription);
  const setStatus = useSetWebhookStatus(subscription, change.handleFailure);
  const confirmation = useWebhookConfirmation({ subscription, onSecret, onError: change.handleFailure });
  const isActive = subscription.status === "active";
  const actions = (
    <WebhookActions
      isActive={isActive}
      isRefreshing={change.isRefreshing}
      isTogglePending={setStatus.isPending}
      rotateButton={rotateButton}
      onToggle={() => setStatus.mutate(isActive ? "disabled" : "active")}
      onAsk={confirmation.ask}
    />
  );
  return (
    <WebhookShell
      current={subscription.url ?? subscription.id}
      title={<span className="break-all">{subscription.url}</span>}
      description={subscription.description}
      actions={actions}
    >
      <FeatureOffNotice feature={PLATFORM_FEATURES.addWebhooks} />
      <WebhookDisabledNotice subscription={subscription} />
      <WebhookSummary subscription={subscription} />
      <DeliveryLog subscriptionId={subscription.id} isActive={isActive} />
      <WebhookConfirmDialog confirmation={confirmation} url={subscription.url} />
    </WebhookShell>
  );
}
