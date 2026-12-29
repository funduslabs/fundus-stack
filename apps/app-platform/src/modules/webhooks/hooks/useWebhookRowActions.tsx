import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { KeyRound, Pause, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import type { IWebhookRowActions } from "../interfaces/IWebhookRowActions.ts";
import { useSetWebhookStatus } from "./useSetWebhookStatus.ts";
import { useWebhookFailed } from "./useWebhookFailed.ts";
import { useWebhookQuestions } from "./useWebhookQuestions.ts";
import { useReadWebhook } from "./useReadWebhook.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * The menu of the rows of the webhooks: enable or disable, rotate the
 * secret and delete, as on the webhook's page; in a demo only delete.
 *
 * @returns The menu, the question before an action and the secret of a rotation.
 */
export function useWebhookRowActions(): IWebhookRowActions {
  const t = useWebhooksText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addWebhooks);
  const { confirmation, ask, close } = useConfirmation();
  const [secret, setSecret] = useState<string>();
  const onError = useWebhookFailed();
  const setStatus = useSetWebhookStatus(onError);
  const { askToRotate, askToDelete } = useWebhookQuestions(ask, { onRotated: setSecret, onError });
  const readCurrent = useReadWebhook();
  function changesOf(row: IWebhookSubscription): readonly IRowAction[] {
    const isActive = row.status === "active";
    const status = isActive ? "disabled" : "active";
    return [
      {
        id: "toggle",
        label: t.fixed(isActive ? "detailDisable" : "detailEnable"),
        icon: isActive ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />,
        onSelect: () => readCurrent(row, (subscription) => setStatus.mutate({ subscription, status })),
      },
      {
        id: "rotate",
        label: t.fixed("detailRotate"),
        icon: <KeyRound aria-hidden="true" />,
        onSelect: () => readCurrent(row, askToRotate),
      },
    ];
  }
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
  return { getRowActions, confirmation, close, secret, forgetSecret: () => setSecret(undefined) };
}
