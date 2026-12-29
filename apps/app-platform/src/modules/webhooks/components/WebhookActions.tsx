import { Button } from "@fundusstack/module-sdk/components";
import { KeyRound, Pause, Play, Trash2 } from "lucide-react";
import type { JSX } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookActionsProps } from "../interfaces/IWebhookActionsProps.ts";

/**
 * The actions of a subscription: enabling or disabling it, rotating its
 * secret and deleting it; only the deletion where webhooks are off.
 *
 * @param props The subscription's state and what each action does.
 * @returns The buttons.
 */
export function WebhookActions(props: IWebhookActionsProps): JSX.Element {
  const t = useWebhooksText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addWebhooks);
  return (
    <div className="flex flex-wrap gap-2">
      {!isOff && (
        <>
          <Button isLoading={props.isTogglePending} disabled={props.isRefreshing} onClick={props.onToggle}>
            {props.isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
            {t.fixed(props.isActive ? "detailDisable" : "detailEnable")}
          </Button>
          <Button
            ref={props.rotateButton}
            disabled={props.isRefreshing}
            onClick={(event) => props.onAsk("rotate", event.currentTarget)}
          >
            <KeyRound aria-hidden />
            {t.fixed("detailRotate")}
          </Button>
        </>
      )}
      <Button
        variant="danger"
        disabled={props.isRefreshing}
        onClick={(event) => props.onAsk("delete", event.currentTarget)}
      >
        <Trash2 aria-hidden />
        {t.fixed("detailDelete")}
      </Button>
    </div>
  );
}
