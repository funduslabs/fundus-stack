import {
  Button,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";

/**
 * The address to invite, with the platform's refusal at the field.
 *
 * @param props The dialog's state and the invitation.
 * @returns The form.
 */
export function InviteUserForm({ form }: IInviteUserFormProps): JSX.Element {
  const { i18n } = useHost();
  const { invite } = form;
  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <DialogHeader>
        <DialogTitle>{i18n.t("invitations.inviteTitle")}</DialogTitle>
        <DialogDescription>{i18n.t("invitations.inviteDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <Field
          label={i18n.t("invitations.email")}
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
          {i18n.t("common.cancel")}
        </Button>
        <Button type="submit" variant="primary" disabled={invite.isPending || form.email.trim() === ""}>
          {i18n.t("invitations.send")}
        </Button>
      </DialogFooter>
    </form>
  );
}
