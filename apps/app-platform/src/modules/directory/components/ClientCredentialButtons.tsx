import { Button } from "@fundusstack/module-sdk/components";
import { FileKey, Plus } from "lucide-react";
import type { JSX, MouseEvent } from "react";
import type { IClientCredentialButtonsProps } from "../interfaces/IClientCredentialButtonsProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Registers a public key or creates a client secret of a service account.
 *
 * @param props "Create secret" and what opens a dialog.
 * @returns The two buttons.
 */
export function ClientCredentialButtons({
  createButton,
  onCreate,
}: IClientCredentialButtonsProps): JSX.Element {
  const t = useDirectoryText();
  function handleRegisterKey(event: MouseEvent<HTMLButtonElement>): void {
    onCreate("key", event.currentTarget);
  }
  function handleCreateSecret(event: MouseEvent<HTMLButtonElement>): void {
    onCreate("secret", event.currentTarget);
  }
  return (
    <>
      <Button size="sm" onClick={handleRegisterKey}>
        <FileKey /> {t.fixed("serviceAccountsCredentialsRegisterKey")}
      </Button>
      <Button ref={createButton} size="sm" onClick={handleCreateSecret}>
        <Plus /> {t.fixed("serviceAccountsCredentialsCreate")}
      </Button>
    </>
  );
}
