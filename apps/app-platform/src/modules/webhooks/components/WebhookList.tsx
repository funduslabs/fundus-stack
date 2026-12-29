import { useRequestedAction } from "@fundusstack/module-sdk";
import type { IWebhookSecret } from "@fundusstack/platform-sdk";
import { Button, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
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
  const t = useWebhooksText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addWebhooks);
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(true));
  const addButton = useRef<HTMLButtonElement>(null);
  const [created, setCreated] = useState<ICreatedWebhook>();
  const handleCreated = ({ subscription, secret }: IWebhookSecret): void => {
    setIsCreating(false);
    setCreated({ id: subscription.id, secret });
  };
  const handleDone = (): void => {
    const id = created?.id;
    setCreated(undefined);
    if (id !== undefined) void navigate({ to: webhookPathOf(id) });
  };
  const add = !isOff && (
    <Button ref={addButton} variant="primary" onClick={() => setIsCreating(true)}>
      <Plus aria-hidden />
      {t.fixed("add")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={t.fixed("title")} actions={add} />
      <FeatureOffNotice feature={PLATFORM_FEATURES.addWebhooks} />
      <WebhooksTable />
      <CreateWebhookDialog
        open={isCreating && !isOff}
        onOpenChange={setIsCreating}
        returnFocusTo={addButton}
        onCreated={handleCreated}
      />
      <WebhookSecretDialog secret={created?.secret} onDone={handleDone} />
    </Page>
  );
}
