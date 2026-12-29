import {
  Button,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The address to invite, with the platform's refusal at the field.
 *
 * @param props The dialog's state and the invitation.
 * @returns The form.
 */
export function InviteUserForm({ form }: IInviteUserFormProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { invite } = form;
  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <DialogHeader>
        <DialogTitle>{t.fixed("invitationsInviteTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("invitationsInviteDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <Field
          label={t.fixed("invitationsEmail")}
          required
          error={invite.isError ? errorText(i18n, invite.error) : undefined}
        >
          <Input
            ref={form.input}
            type="email"
            autoComplete="off"
            value={form.email}
            onChange={form.handleEmailChange}
          />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="ghost" disabled={invite.isPending} onClick={form.handleCancel}>
          {i18n.fixed("common.cancel")}
        </Button>
        <Button type="submit" variant="primary" disabled={invite.isPending || form.email.trim() === ""}>
          {t.fixed("invitationsSend")}
        </Button>
      </DialogFooter>
    </form>
  );
}
