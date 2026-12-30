import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { KeyRound, Pause, Pencil, Play } from "lucide-react";
import type { IUseWebhookRowChangesArgs } from "../interfaces/IUseWebhookRowChangesArgs.ts";
import { useReadWebhook } from "./useReadWebhook.ts";
import { useSetWebhookStatus } from "./useSetWebhookStatus.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * The entries of a row's menu that change a webhook: edit, enable or
 * disable, and rotate the secret.
 *
 * @param args What opens the form, what asks before a rotation and what reports a failure.
 * @returns The function that lists the entries of a row.
 */
export function useWebhookRowChanges({
  onEdit,
  onRotate,
  onError,
}: IUseWebhookRowChangesArgs): (row: IWebhookSubscription) => readonly IRowAction[] {
  const t = useWebhooksText();
  const setStatus = useSetWebhookStatus(onError);
  const readCurrent = useReadWebhook();
  return (row) => {
    const isActive = row.status === "active";
    const status = isActive ? "disabled" : "active";
    return [
      {
        id: "edit",
        label: t.fixed("detailEdit"),
        icon: <Pencil aria-hidden="true" />,
        onSelect: () => readCurrent(row, onEdit),
      },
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
        onSelect: () => readCurrent(row, onRotate),
      },
    ];
  };
}
