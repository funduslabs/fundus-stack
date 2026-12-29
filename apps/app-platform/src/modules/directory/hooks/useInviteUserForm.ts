import { useRequestedAction, useUsageFlow } from "@fundusstack/module-sdk";
import { useEffect, useRef, useState } from "react";
import type { IInviteUserForm } from "../interfaces/IInviteUserForm.ts";
import { useInviteUser } from "./useInviteUser.ts";

/**
 * The state of the dialog that invites a user. The command menu opens it
 * with `?action=invite`; a refusal of the platform focuses the address,
 * so screen readers announce it.
 *
 * @returns The dialog's state and the invitation.
 */
export function useInviteUserForm(): IInviteUserForm {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useRequestedAction("invite", () => setIsOpen(true));
  const invite = useInviteUser(handleInvited, useUsageFlow({ flow: "invite_user", isOpen }));
  function handleInvited(): void {
    setIsOpen(false);
    setEmail("");
    invite.reset();
  }
  useEffect(() => {
    if (invite.isError) input.current?.focus();
  }, [invite.isError]);
  return {
    isOpen,
    email,
    input,
    invite,
    handleOpenChange: (next) => {
      // A submitted invitation stays attached to its dialog until the platform answers.
      if (invite.isPending) return;
      setIsOpen(next);
      if (!next) invite.reset();
    },
    handleEmailChange: (event) => setEmail(event.target.value),
    handleSubmit: (event) => {
      event.preventDefault();
      invite.mutate(email.trim());
    },
    handleCancel: () => setIsOpen(false),
  };
}
