import {
  Form,
  Button,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { InviteUserAccessFields } from "./InviteUserAccessFields.tsx";
import { InviteUserEmailField } from "./InviteUserEmailField.tsx";

/**
 * The address to invite, with the platform's refusal at the field, and the
 * teams and roles of the person.
 *
 * @param props The dialog's state and the invitation.
 * @returns The form.
 */
export function InviteUserForm({ form }: IInviteUserFormProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { invite } = form;
  return (
    <Form onSubmit={form.handleSubmit}>
      <DialogHeader>
        <DialogTitle>{t.fixed("invitationsInviteTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("invitationsInviteDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <InviteUserEmailField form={form} />
        <InviteUserAccessFields form={form} />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="ghost" disabled={invite.isPending} onClick={form.handleCancel}>
          {i18n.fixed("common.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={invite.isPending}>
          {t.fixed("invitationsSend")}
        </Button>
      </DialogFooter>
    </Form>
  );
}
