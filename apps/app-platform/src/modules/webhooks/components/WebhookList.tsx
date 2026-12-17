import { useRequestedAction } from "@fundusstack/module-sdk";
import type { WebhookSecret } from "@fundusstack/platform-sdk";
import { Button, Page, PageHeader } from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { CreateWebhookDialog } from "./CreateWebhookDialog.tsx";
import type { ICreatedWebhook } from "../interfaces/ICreatedWebhook.ts";
import { WebhookSecretDialog } from "./WebhookSecretDialog.tsx";
import { WebhooksTable } from "./WebhooksTable.tsx";
import { webhookPathOf } from "../services/webhookPathOf.ts";

/**
 * The list of webhooks, the dialog that adds one and the secret of the
 * added one, after which its page opens.
 *
 * @returns The page.
 */
export function WebhookList(): JSX.Element {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(true));
  const addButton = useRef<HTMLButtonElement>(null);
  const [created, setCreated] = useState<ICreatedWebhook>();
  const handleCreated = ({ subscription, secret }: WebhookSecret): void => {
    setIsCreating(false);
    setCreated({ id: subscription.id, secret });
  };
  const handleDone = (): void => {
    const id = created?.id;
    setCreated(undefined);
    if (id !== undefined) void navigate({ to: webhookPathOf(id) });
  };
  const add = (
    <Button ref={addButton} variant="primary" onClick={() => setIsCreating(true)}>
      <Plus aria-hidden />
      {i18n.t("webhooks.add")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={i18n.t("webhooks.title")} actions={add} />
      <WebhooksTable />
      <CreateWebhookDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        returnFocusTo={addButton}
        onCreated={handleCreated}
      />
      <WebhookSecretDialog secret={created?.secret} onDone={handleDone} />
    </Page>
  );
}
