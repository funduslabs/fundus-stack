import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IAcceptInvitationButtonProps } from "../interfaces/IAcceptInvitationButtonProps.ts";

/**
 * The button that submits the form accepting an invitation.
 *
 * @param props See {@link IAcceptInvitationButtonProps}.
 * @returns The button.
 */
export function AcceptInvitationButton({
  language,
  disabled,
  isPending,
}: IAcceptInvitationButtonProps): JSX.Element {
  const t = useAuthText(language);
  return (
    <Button
      type="submit"
      variant="primary"
      size="lg"
      className="w-full"
      disabled={disabled}
      isLoading={isPending}
    >
      {t.fixed("invitationAccept")}
    </Button>
  );
}
