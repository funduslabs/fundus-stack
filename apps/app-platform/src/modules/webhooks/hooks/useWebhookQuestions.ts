import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import type { IUseRotateSecretArgs } from "../interfaces/IUseRotateSecretArgs.ts";
import type { IWebhookQuestions } from "../interfaces/IWebhookQuestions.ts";
import { useDeleteWebhook } from "./useDeleteWebhook.ts";
import { useRotateSecret } from "./useRotateSecret.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * The questions before the secret of a webhook in the list is rotated, or
 * the webhook deleted.
 *
 * @param ask Asks a question.
 * @param handlers What gets the new secret and what reports a failure.
 * @returns What asks each of them.
 */
export function useWebhookQuestions(
  ask: IConfirmationState["ask"],
  handlers: IUseRotateSecretArgs,
): IWebhookQuestions {
  const t = useWebhooksText();
  const rotate = useRotateSecret(handlers);
  const remove = useDeleteWebhook({ onError: handlers.onError });
  return {
    askToRotate: (subscription) =>
      ask({
        title: t.fixed("detailRotateTitle"),
        description: t.fixed("detailRotateDescription"),
        confirm: t.fixed("detailRotateConfirm"),
        run: () => rotate.mutate(subscription),
      }),
    askToDelete: (subscription) =>
      ask({
        title: t.fixed("detailDeleteTitle"),
        description: t("detailDeleteDescription", { url: subscription.url ?? "" }),
        confirm: t.fixed("detailDeleteConfirm"),
        isDanger: true,
        run: () => remove.mutate(subscription),
      }),
  };
}
