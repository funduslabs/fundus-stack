import { useRequestedAction } from "@fundusstack/module-sdk";
import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { Button, Page, PageHeader, toast } from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import { identityProviderPathOf } from "../services/identityProviderPathOf.ts";
import { IdentityProviderDialog } from "./IdentityProviderDialog.tsx";
import { IdentityProvidersTable } from "./IdentityProvidersTable.tsx";

/**
 * The list of identity providers and the dialog that adds one, after
 * which its page opens with the redirect URI to register.
 *
 * @returns The page.
 */
export function IdentityProviderList(): JSX.Element {
  const t = useIdentityProvidersText();
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(true));
  const addButton = useRef<HTMLButtonElement>(null);
  const handleSaved = (saved: IVersionedIdentityProvider): void => {
    setIsCreating(false);
    toast(t("created"), { variant: "success" });
    void navigate({ to: identityProviderPathOf(saved.id) });
  };
  const add = (
    <Button ref={addButton} variant="primary" onClick={() => setIsCreating(true)}>
      <Plus aria-hidden />
      {t("add")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={t("title")} description={t("description")} actions={add} />
      <IdentityProvidersTable />
      <IdentityProviderDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        returnFocusTo={addButton}
        onSaved={handleSaved}
      />
    </Page>
  );
}
