import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import type { IWebhookRowDialogsProps } from "../interfaces/IWebhookRowDialogsProps.ts";
import { EditWebhookDialog } from "./EditWebhookDialog.tsx";
import { WebhookSecretDialog } from "./WebhookSecretDialog.tsx";

/**
 * The dialogs of the menu of the webhooks: the form that changes one, the
 * question before an action and the secret of a rotation.
 *
 * @param props The menu.
 * @returns The dialogs.
 */
export function WebhookRowDialogs({ actions }: IWebhookRowDialogsProps): JSX.Element {
  return (
    <>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
      {actions.editing !== undefined && (
        <EditWebhookDialog subscription={actions.editing} onClose={actions.stopEditing} />
      )}
      <WebhookSecretDialog secret={actions.secret} onDone={actions.forgetSecret} />
    </>
  );
}
