import { Button, Dialog, DialogContent, DialogTrigger } from "@fundusstack/module-sdk/components";
import { UserPlus } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { InviteUserForm } from "./InviteUserForm.tsx";
import { useInviteUserForm } from "../hooks/useInviteUserForm.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Invites someone by email (`platform.manage_users`). The platform sends
 * the mail; the address shows up in the pending invitations. Refusals
 * (already a member, already invited) are shown at the field. The command
 * menu opens it with `?action=invite`.
 *
 * @returns The button and its dialog.
 */
export function InviteUserDialog(): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const form = useInviteUserForm();
  return (
    <Dialog open={form.isOpen} onOpenChange={form.handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="primary">
          <UserPlus /> {t.fixed("invitationsInvite")}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={i18n.t("common.close")}>
        <InviteUserForm form={form} />
      </DialogContent>
    </Dialog>
  );
}
