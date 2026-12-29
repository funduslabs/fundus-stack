import { toast } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderRowDialogsProps } from "../interfaces/IIdentityProviderRowDialogsProps.ts";
import { IdentityProviderDialog } from "./IdentityProviderDialog.tsx";

/**
 * The dialogs of the menu of the identity providers: the question before
 * deleting, and the form that edits one.
 *
 * @param props The menu.
 * @returns The dialogs.
 */
export function IdentityProviderRowDialogs({ actions }: IIdentityProviderRowDialogsProps): JSX.Element {
  const t = useIdentityProvidersText();
  const { editing, stopEditing } = actions;
  function handleSaved(): void {
    stopEditing();
    toast(t.fixed("saved"), { variant: "success" });
  }
  return (
    <>
      <ConfirmDialog confirmation={actions.confirmation} onClose={actions.close} />
      {editing !== undefined && (
        <IdentityProviderDialog open onOpenChange={stopEditing} provider={editing} onSaved={handleSaved} />
      )}
    </>
  );
}
