import { Button } from "@fundusstack/ui";
import { KeyRound, Pause, Play, Trash2 } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhookActionsProps } from "../interfaces/IWebhookActionsProps.ts";

/**
 * The actions of a subscription: enabling or disabling it, rotating its
 * secret and deleting it.
 *
 * @param props The subscription's state and what each action does.
 * @returns The buttons.
 */
export function WebhookActions(props: IWebhookActionsProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <div className="flex flex-wrap gap-2">
      <Button isLoading={props.isTogglePending} disabled={props.isRefreshing} onClick={props.onToggle}>
        {props.isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
        {i18n.t(props.isActive ? "webhooks.detail.disable" : "webhooks.detail.enable")}
      </Button>
      <Button
        ref={props.rotateButton}
        disabled={props.isRefreshing}
        onClick={(event) => props.onAsk("rotate", event.currentTarget)}
      >
        <KeyRound aria-hidden />
        {i18n.t("webhooks.detail.rotate")}
      </Button>
      <Button
        variant="danger"
        disabled={props.isRefreshing}
        onClick={(event) => props.onAsk("delete", event.currentTarget)}
      >
        <Trash2 aria-hidden />
        {i18n.t("webhooks.detail.delete")}
      </Button>
    </div>
  );
}
