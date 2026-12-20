import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/ui";
import { type JSX, useRef, useState } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderOverviewProps } from "../interfaces/IIdentityProviderOverviewProps.ts";
import { IdentityProviderActions } from "./IdentityProviderActions.tsx";
import { IdentityProviderDialog } from "./IdentityProviderDialog.tsx";
import { IdentityProviderShell } from "./IdentityProviderShell.tsx";
import { IdentityProviderSummary } from "./IdentityProviderSummary.tsx";

/**
 * A provider as read: its actions, its summary and the form that changes it.
 *
 * @param props The provider.
 * @returns The page.
 */
export function IdentityProviderOverview({ provider }: IIdentityProviderOverviewProps): JSX.Element {
  const t = useIdentityProvidersText();
  const [isEditing, setIsEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const handleSaved = (_saved: IVersionedIdentityProvider): void => {
    setIsEditing(false);
    toast(t("saved"), { variant: "success" });
  };
  const actions = (
    <IdentityProviderActions provider={provider} editButton={editButton} onEdit={() => setIsEditing(true)} />
  );
  return (
    <IdentityProviderShell
      current={provider.name ?? provider.id}
      title={provider.name}
      description={provider.issuer}
      actions={actions}
    >
      <IdentityProviderSummary provider={provider} />
      <IdentityProviderDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        provider={provider}
        returnFocusTo={editButton}
        onSaved={handleSaved}
      />
    </IdentityProviderShell>
  );
}
