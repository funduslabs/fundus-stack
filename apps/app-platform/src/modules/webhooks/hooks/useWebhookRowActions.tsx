import type { IVersionedWebhookSubscription, IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import type { IWebhookRowActions } from "../interfaces/IWebhookRowActions.ts";
import { useWebhookFailed } from "./useWebhookFailed.ts";
import { useWebhookQuestions } from "./useWebhookQuestions.ts";
import { useReadWebhook } from "./useReadWebhook.ts";
import { useWebhookRowChanges } from "./useWebhookRowChanges.tsx";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * The menu of the rows of the webhooks: edit, enable or disable, rotate the
 * secret and delete, as on the webhook's page; in a demo only delete.
 *
 * @returns The menu, the question before an action, the webhook being edited and the secret of a rotation.
 */
export function useWebhookRowActions(): IWebhookRowActions {
  const t = useWebhooksText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addWebhooks);
  const { confirmation, ask, close } = useConfirmation();
  const [editing, setEditing] = useState<IVersionedWebhookSubscription>();
  const [secret, setSecret] = useState<string>();
  const onError = useWebhookFailed();
  const { askToRotate, askToDelete } = useWebhookQuestions(ask, { onRotated: setSecret, onError });
  const readCurrent = useReadWebhook();
  const changesOf = useWebhookRowChanges({ onEdit: setEditing, onRotate: askToRotate, onError });
  const getRowActions = (row: IWebhookSubscription): readonly IRowAction[] => [
    ...(isOff ? [] : changesOf(row)),
    {
      id: "delete",
      label: t.fixed("detailDelete"),
      icon: <Trash2 aria-hidden="true" />,
      variant: "danger",
      onSelect: () => readCurrent(row, askToDelete),
    },
  ];
  return {
    getRowActions,
    confirmation,
    close,
    editing,
    stopEditing: () => setEditing(undefined),
    secret,
    forgetSecret: () => setSecret(undefined),
  };
}
