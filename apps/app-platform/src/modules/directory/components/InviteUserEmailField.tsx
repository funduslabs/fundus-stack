import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { EMAIL_ADDRESS } from "../constants/EMAIL_ADDRESS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";
import { isInvitedAccessRefusal } from "../services/isInvitedAccessRefusal.ts";

/**
 * The address to invite, with the platform's refusal of it.
 *
 * @param props The dialog's state and the invitation.
 * @returns The field.
 */
export function InviteUserEmailField({ form }: IInviteUserFormProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { invite } = form;
  const email = form.email.trim();
  const isRefused = invite.isError && !isInvitedAccessRefusal(invite.error);
  return (
    <Field
      label={t.fixed("invitationsEmail")}
      required
      isMissing={email === ""}
      problem={email !== "" && !EMAIL_ADDRESS.test(email) && t.fixed("invitationsEmailInvalid")}
      error={isRefused ? errorText(i18n, invite.error) : undefined}
    >
      <Input
        ref={form.input}
        type="email"
        autoComplete="off"
        value={form.email}
        onChange={form.handleEmailChange}
      />
    </Field>
  );
}
