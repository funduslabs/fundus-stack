import { Button } from "@fundusstack/ui";
import type { JSX, MouseEvent } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRevokeClientCredentialButtonProps } from "../interfaces/IRevokeClientCredentialButtonProps.ts";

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
  const { i18n } = useHost();
  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    onRevoke(credential, event.currentTarget);
  }
  return (
    <Button
      size="sm"
      variant="danger-ghost"
      aria-label={i18n.t("serviceAccounts.credentials.revokeLabel", { name: credential.name })}
      onClick={handleClick}
    >
      {i18n.t("serviceAccounts.credentials.revoke")}
    </Button>
  );
}
