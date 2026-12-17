import { useWebhookSubscription } from "@fundusstack/platform-sdk/react";
import { Skeleton } from "@fundusstack/ui";
import { type JSX, useRef, useState } from "react";
import type { IWebhookDetailProps } from "../interfaces/IWebhookDetailProps.ts";
import { WebhookFailure } from "./WebhookFailure.tsx";
import { WebhookOverview } from "./WebhookOverview.tsx";
import { WebhookSecretDialog } from "./WebhookSecretDialog.tsx";
import { WebhookShell } from "./WebhookShell.tsx";

/**
 * One subscription by its id: loading, missing, failed, or its overview;
 * and its new secret after a rotation.
 *
 * @param props The id of the subscription.
 * @returns The page.
 */
export function WebhookDetail({ subscriptionId }: IWebhookDetailProps): JSX.Element {
  const subscription = useWebhookSubscription(subscriptionId);
  // Held above the page's states: a failing refresh must not take a secret
  // with it that the platform showed only once.
  const [secret, setSecret] = useState<string>();
  const rotateButton = useRef<HTMLButtonElement>(null);
  let content: JSX.Element;
  if (subscription.isError) {
    content = (
      <WebhookFailure
        subscriptionId={subscriptionId}
        error={subscription.error}
        onRetry={() => void subscription.refetch()}
      />
    );
  } else if (subscription.data === undefined) {
    content = (
      <WebhookShell current={subscriptionId} title={<Skeleton className="h-7 w-80" />} isBusy>
        <Skeleton className="h-40 w-full" />
      </WebhookShell>
    );
  } else {
    content = (
      <WebhookOverview subscription={subscription.data} rotateButton={rotateButton} onSecret={setSecret} />
    );
  }
  return (
    <>
      {content}
      <WebhookSecretDialog secret={secret} onDone={() => setSecret(undefined)} returnFocusTo={rotateButton} />
    </>
  );
}
