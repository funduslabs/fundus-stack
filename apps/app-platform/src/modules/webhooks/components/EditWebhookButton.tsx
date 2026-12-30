import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { Button } from "@fundusstack/module-sdk/components";
import { Pencil } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IEditWebhookButtonProps } from "../interfaces/IEditWebhookButtonProps.ts";
import { EditWebhookDialog } from "./EditWebhookDialog.tsx";

/**
 * The button on a webhook's page that opens the form to change it.
 *
 * @param props The subscription and whether changes wait.
 * @returns The button and, while it is open, the dialog.
 */
export function EditWebhookButton({ subscription, isDisabled }: IEditWebhookButtonProps): JSX.Element {
  const t = useWebhooksText();
  const button = useRef<HTMLButtonElement>(null);
  // Kept as it was at the click: the page may read a newer version while the form is open.
  const [editing, setEditing] = useState<IVersionedWebhookSubscription>();
  return (
    <>
      <Button ref={button} disabled={isDisabled} onClick={() => setEditing(subscription)}>
        <Pencil aria-hidden />
        {t.fixed("detailEdit")}
      </Button>
      {editing !== undefined && (
        <EditWebhookDialog
          subscription={editing}
          onClose={() => setEditing(undefined)}
          returnFocusTo={button}
        />
      )}
    </>
  );
}
