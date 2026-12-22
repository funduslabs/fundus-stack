import { useState } from "react";
import type { IClientCredentialIssue } from "../interfaces/IClientCredentialIssue.ts";
import type { IUseClientCredentialIssueArgs } from "../interfaces/IUseClientCredentialIssueArgs.ts";
import { publicKeyOf } from "../services/publicKeyOf.ts";
import { useClientCredentialRequest } from "./useClientCredentialRequest.ts";
import { useSecretFocus } from "./useSecretFocus.ts";

/**
 * The form that creates a client credential of a service account. A client
 * secret is shown this once (`meta.credential`); a public key is checked in the
 * browser first, has no secret to show and closes the dialog.
 *
 * @param args The account, the kind and how to close the dialog.
 * @returns The form and the secret.
 */
export function useClientCredentialIssue({
  serviceAccount,
  kind,
  onClose,
}: IUseClientCredentialIssueArgs): IClientCredentialIssue {
  const [name, setName] = useState("");
  const [publicKeyText, setPublicKeyText] = useState("");
  const [isPublicKeyRefused, setIsPublicKeyRefused] = useState(false);
  const request = useClientCredentialRequest({ serviceAccount, kind, onRegistered: onClose });
  const secretField = useSecretFocus(request.created);
  return {
    ...request,
    name,
    publicKeyText,
    isPublicKeyRefused,
    secretField,
    handleNameChange: (event) => setName(event.target.value),
    handlePublicKeyChange: (event) => {
      setPublicKeyText(event.target.value);
      setIsPublicKeyRefused(false);
    },
    handleSubmit: (event) => {
      event.preventDefault();
      const publicKey = kind === "key" ? publicKeyOf(publicKeyText) : undefined;
      const isRefused = kind === "key" && publicKey === undefined;
      setIsPublicKeyRefused(isRefused);
      if (!isRefused) request.issue({ name: name.trim(), publicKey });
    },
    handleClose: () => {
      // A secret being created would be live without anyone having seen it.
      if (request.isPending) return;
      request.clear();
      onClose();
    },
  };
}
