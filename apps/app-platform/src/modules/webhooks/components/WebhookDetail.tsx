import { Skeleton } from "@fundusstack/module-sdk/components";
import { type JSX, useRef, useState } from "react";
import { WebhookSkeleton } from "./WebhookSkeleton.tsx";
import { useWebhook } from "../hooks/useWebhook.ts";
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
  const subscription = useWebhook(subscriptionId);
  // Held above the page's states: a failing refresh must not take a secret
  // with it that the platform showed only once.
  const [secret, setSecret] = useState<string>();
  const rotateButton = useRef<HTMLButtonElement>(null);
  let content: JSX.Element;
  if (subscription.isError) {
    content = <WebhookFailure error={subscription.error} onRetry={() => void subscription.refetch()} />;
  } else if (subscription.data === undefined) {
    content = (
      <WebhookShell title={<Skeleton className="h-8 w-80 max-w-full" />} isBusy>
        <WebhookSkeleton />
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
