import { useRequestedAction } from "@fundusstack/module-sdk";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  Input,
  toast,
} from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { errorText } from "../../services/errorText.ts";
import { writeDocument } from "../../services/platformDocuments.ts";
import { useScopedQueryKey } from "../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../providers/HostProvider.tsx";

/**
 * Invites someone by email (`POST /organization/invitations`,
 * `platform.manage_users`). The platform sends the mail; the address shows
 * up in the pending invitations. Refusals (already a member, already
 * invited) are shown at the field. The command menu opens it with
 * `?action=invite`.
 */
export function InviteUserDialog() {
  const { i18n, fetch } = useHost();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  useRequestedAction("invite", () => setOpen(true));
  const input = useRef<HTMLInputElement>(null);
  const invite = useMutation({
    mutationFn: (address: string) =>
      writeDocument(fetch, {
        method: "POST",
        path: "/api/platform/v1/organization/invitations",
        body: { data: { type: "invitations", attributes: { email: address } } },
        idempotent: true,
      }),
    onSuccess: async (_, address) => {
      toast(i18n.t("invitations.sent", { email: address }), { variant: "success" });
      setOpen(false);
      setEmail("");
      invite.reset();
      await queryClient.invalidateQueries({ queryKey: key("invitations") });
    },
  });
  // A refusal is shown at the field; focusing it lets screen readers announce it.
  useEffect(() => {
    if (invite.isError) input.current?.focus();
  }, [invite.isError]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    invite.mutate(email.trim());
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // A submitted invitation stays attached to its dialog until the platform answers.
        if (invite.isPending) return;
        setOpen(next);
        if (!next) invite.reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="primary">
          <UserPlus /> {i18n.t("invitations.invite")}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={i18n.t("common.close")}>
        <form onSubmit={submit} noValidate>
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
                ref={input}
                type="email"
                autoComplete="off"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="ghost" disabled={invite.isPending} onClick={() => setOpen(false)}>
              {i18n.t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={invite.isPending || email.trim() === ""}>
              {i18n.t("invitations.send")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
