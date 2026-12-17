import { Button } from "@fundusstack/ui";
import { FileKey, Plus } from "lucide-react";
import type { JSX, MouseEvent } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IClientCredentialButtonsProps } from "../interfaces/IClientCredentialButtonsProps.ts";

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
  const { i18n } = useHost();
  function handleRegisterKey(event: MouseEvent<HTMLButtonElement>): void {
    onCreate("key", event.currentTarget);
  }
  function handleCreateSecret(event: MouseEvent<HTMLButtonElement>): void {
    onCreate("secret", event.currentTarget);
  }
  return (
    <>
      <Button size="sm" onClick={handleRegisterKey}>
        <FileKey /> {i18n.t("serviceAccounts.credentials.registerKey")}
      </Button>
      <Button ref={createButton} size="sm" onClick={handleCreateSecret}>
        <Plus /> {i18n.t("serviceAccounts.credentials.create")}
      </Button>
    </>
  );
}
