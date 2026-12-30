import { useRequestedAction, useUsageFlow } from "@fundusstack/module-sdk";
import { useEffect, useRef, useState } from "react";
import { EMPTY_INVITATION } from "../constants/EMPTY_INVITATION.ts";
import { EMAIL_ADDRESS } from "../constants/EMAIL_ADDRESS.ts";
import type { IInviteUserForm } from "../interfaces/IInviteUserForm.ts";
import { isInvitedAccessRefusal } from "../services/isInvitedAccessRefusal.ts";
import { useInviteUser } from "./useInviteUser.ts";

/**
 * The state of the dialog that invites a user. The command menu opens it
 * with `?action=invite`; a refusal of the address focuses its field,
 * so screen readers announce it.
 *
 * @returns The dialog's state and the invitation.
 */
export function useInviteUserForm(): IInviteUserForm {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_INVITATION);
  const input = useRef<HTMLInputElement>(null);
  useRequestedAction("invite", () => setIsOpen(true));
  const invite = useInviteUser(handleInvited, useUsageFlow({ flow: "invite_user", isOpen }));
  function handleInvited(): void {
    setIsOpen(false);
    setDraft(EMPTY_INVITATION);
    invite.reset();
  }
  useEffect(() => {
    if (invite.isError && !isInvitedAccessRefusal(invite.error)) input.current?.focus();
  }, [invite.isError, invite.error]);
  return {
    isOpen,
    ...draft,
    input,
    invite,
    handleOpenChange: (next) => {
      // A submitted invitation stays attached to its dialog until the platform answers.
      if (invite.isPending) return;
      setIsOpen(next);
      if (!next) invite.reset();
    },
    handleEmailChange: ({ target }) => setDraft((current) => ({ ...current, email: target.value })),
    handleTeamsChange: (teamIds) => setDraft((current) => ({ ...current, teamIds })),
    handleRolesChange: (roleIds) => setDraft((current) => ({ ...current, roleIds })),
    handleSubmit: (event) => {
      event.preventDefault();
      const email = draft.email.trim();
      if (EMAIL_ADDRESS.test(email) && !invite.isPending) invite.mutate({ ...draft, email });
    },
    handleCancel: () => setIsOpen(false),
  };
}
