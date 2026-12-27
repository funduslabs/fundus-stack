import { Button } from "@fundusstack/module-sdk/components";
import type { JSX, MouseEvent } from "react";
import type { IRevokeClientCredentialButtonProps } from "../interfaces/IRevokeClientCredentialButtonProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Asks before revoking a client credential.
 *
 * @param props The credential and the question.
 * @returns The button.
 */
export function RevokeClientCredentialButton({
  credential,
  onRevoke,
}: IRevokeClientCredentialButtonProps): JSX.Element {
  const t = useDirectoryText();
  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    onRevoke(credential, event.currentTarget);
  }
  return (
    <Button
      size="sm"
      variant="danger-ghost"
      aria-label={t("serviceAccountsCredentialsRevokeLabel", { name: credential.name })}
      onClick={handleClick}
    >
      {t("serviceAccountsCredentialsRevoke")}
    </Button>
  );
}
