import type { IServiceAccount, IServiceAccountCredential } from "@fundusstack/platform-sdk";
import { useRef, useState } from "react";
import { useReturnFocus } from "../../../hooks/useReturnFocus.ts";
import type { IClientCredentialDialogs } from "../interfaces/IClientCredentialDialogs.ts";
import type { ICredentialKind } from "../interfaces/ICredentialKind.ts";
import { useRevokeClientCredential } from "./useRevokeClientCredential.ts";

/**
 * Which dialog of a service account's client credentials is open, and the revocation.
 *
 * @param serviceAccount The account.
 * @returns The dialogs' state.
 */
export function useClientCredentialDialogs(serviceAccount: IServiceAccount): IClientCredentialDialogs {
  const [creating, setCreating] = useState<ICredentialKind | null>(null);
  const [revoking, setRevoking] = useState<IServiceAccountCredential | null>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  // A revoked credential's row is gone; focus goes to "Create secret".
  const returnFocus = useReturnFocus(createButton);
  const revoke = useRevokeClientCredential(serviceAccount, () => setRevoking(null));
  return {
    creating,
    revoking,
    createButton,
    returnFocus,
    revoke,
    handleCreate: (kind, opener) => {
      returnFocus.remember(opener);
      setCreating(kind);
    },
    handleCreateClose: () => setCreating(null),
    handleRevoke: (credential) => {
      // The menu of the row gave focus back to its button before it asks.
      if (document.activeElement instanceof HTMLElement) returnFocus.remember(document.activeElement);
      setRevoking(credential);
    },
    handleRevokeOpenChange: (open) => {
      if (!open) setRevoking(null);
    },
    handleRevokeConfirm: (event) => {
      // Stays open until the platform answered.
      event.preventDefault();
      if (revoking !== null) revoke.mutate(revoking);
    },
  };
}
