import { useState } from "react";
import { useReturnFocus } from "../../../hooks/useReturnFocus.ts";
import type { IUseWebhookConfirmationArgs } from "../interfaces/IUseWebhookConfirmationArgs.ts";
import type { IWebhookConfirm } from "../interfaces/IWebhookConfirm.ts";
import type { IWebhookConfirmation } from "../interfaces/IWebhookConfirmation.ts";
import { useDeleteWebhook } from "./useDeleteWebhook.ts";
import { useRotateSecret } from "./useRotateSecret.ts";

/**
 * Asks before a subscription's secret is rotated or the subscription is
 * deleted, runs it and closes once the platform answered; focus returns to
 * the button that asked.
 *
 * @param args The subscription, what shows a new secret and what reports a failure.
 * @returns The state of the confirmation.
 */
export function useWebhookConfirmation({
  subscription,
  onSecret,
  onError,
}: IUseWebhookConfirmationArgs): IWebhookConfirmation {
  const [confirm, setConfirm] = useState<IWebhookConfirm>();
  // The button that opened the confirmation, where focus returns when it closes.
  const returnFocus = useReturnFocus();
  const close = (): void => setConfirm(undefined);
  const handleRotated = (secret: string): void => {
    close();
    onSecret(secret);
  };
  const handleRotateFailed = (error: unknown): void => {
    close();
    onError(error);
  };
  const rotate = useRotateSecret({ subscription, onRotated: handleRotated, onError: handleRotateFailed });
  const remove = useDeleteWebhook({ subscription, onSettled: close, onError });
  const ask = (kind: IWebhookConfirm, opener: HTMLElement): void => {
    returnFocus.remember(opener);
    setConfirm(kind);
  };
  const run = (): void => {
    if (confirm === "delete") remove.mutate();
    else void rotate.run();
  };
  const isPending = rotate.isPending || remove.isPending;
  return { confirm, isPending, ask, close, run, onCloseAutoFocus: returnFocus.onCloseAutoFocus };
}
