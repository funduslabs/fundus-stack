import {
  Alert,
  Button,
  PageSection,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@fundusstack/ui";
import { Ban, Send } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { errorText } from "../../services/errorText.ts";
import { isHidden } from "../../services/isHidden.ts";
import { readDocument } from "../../services/readDocument.ts";
import { writeDocument } from "../../services/writeDocument.ts";
import { useCollection } from "../../hooks/useCollection.ts";
import { useScopedQueryKey } from "../../hooks/useScopedQueryKey.ts";
import { ConfirmButton } from "../../components/ConfirmButton.tsx";
import { useHost } from "../../hooks/useHost.ts";
import { formatDateTime } from "../../services/formatDateTime.ts";

/** Attributes of an invitation (`invitations`). */
interface InvitationAttributes {
  readonly email: string;
  readonly status: "pending" | "accepted" | "expired" | "revoked";
  readonly expiresAt: string;
  readonly createdAt: string;
}

const INVITATIONS = "/api/platform/v1/organization/invitations";

/**
 * The pending invitations of the organisation (`platform.manage_users`):
 * when each expires, sending the mail again and revoking. Without the
 * permission the platform answers 403 and the section is not shown.
 */
export function InvitationsSection() {
  const { i18n, fetch } = useHost();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  const invitations = useCollection<InvitationAttributes>(
    ["invitations", "pending"],
    `${INVITATIONS}?filter%5Bstatus%5D=pending&sort=-createdAt`,
  );
  const rows = invitations.data?.pages.flatMap((page) => page.data) ?? [];
  const emailOf = (id: string) => rows.find((row) => row.id === id)?.attributes.email ?? "";
  const refresh = () => queryClient.invalidateQueries({ queryKey: key("invitations") });
  const resend = useMutation({
    mutationFn: (id: string) =>
      writeDocument(fetch, { method: "POST", path: `${INVITATIONS}/${id}/resend`, isIdempotent: true }),
    onSuccess: (_, id) => toast(i18n.t("invitations.resent", { email: emailOf(id) }), { variant: "success" }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    // Resending sends a new link with a new expiry.
    onSettled: refresh,
  });
  const revoke = useMutation({
    // The list carries no ETag; the invitation's own answer does.
    mutationFn: async (id: string) => {
      const { etag } = await readDocument<InvitationAttributes>(fetch, `${INVITATIONS}/${id}`);
      return writeDocument(fetch, {
        method: "PATCH",
        path: `${INVITATIONS}/${id}`,
        body: { data: { type: "invitations", id, attributes: { status: "revoked" } } },
        etag,
      });
    },
    onSuccess: (_, id) =>
      toast(i18n.t("invitations.revoked", { email: emailOf(id) }), { variant: "success" }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: refresh,
  });

  if (invitations.isError && rows.length === 0 && isHidden(invitations.error)) return null;
  return (
    <PageSection title={i18n.t("invitations.title")} description={i18n.t("invitations.description")}>
      {invitations.isError && rows.length === 0 ? (
        <Alert tone="danger">{errorText(i18n, invitations.error)}</Alert>
      ) : rows.length === 0 ? (
        <p className="text-fg-muted">
          {invitations.isPending ? i18n.t("common.loading") : i18n.t("invitations.none")}
        </p>
      ) : (
        <Table>
          <TableCaption className="sr-only">{i18n.t("invitations.title")}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>{i18n.t("invitations.email")}</TableHead>
              <TableHead>{i18n.t("invitations.invitedAt")}</TableHead>
              <TableHead>{i18n.t("invitations.expiresAt")}</TableHead>
              <TableHead className="text-end">{i18n.t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ id, attributes }) => (
              <TableRow key={id}>
                <TableCell className="font-medium">{attributes.email}</TableCell>
                <TableCell className="text-fg-muted">
                  {formatDateTime(i18n.language, attributes.createdAt)}
                </TableCell>
                <TableCell className="text-fg-muted">
                  {formatDateTime(i18n.language, attributes.expiresAt)}
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={resend.isPending}
                      aria-label={i18n.t("invitations.resendFor", { email: attributes.email })}
                      onClick={() => resend.mutate(id)}
                    >
                      <Send />
                      {i18n.t("invitations.resend")}
                    </Button>
                    <ConfirmButton
                      size="sm"
                      variant="danger-ghost"
                      tone="danger"
                      disabled={revoke.isPending}
                      aria-label={i18n.t("invitations.revokeFor", { email: attributes.email })}
                      title={i18n.t("invitations.revokeTitle")}
                      description={i18n.t("invitations.revokeDescription", { email: attributes.email })}
                      confirm={i18n.t("invitations.revoke")}
                      onConfirm={() => revoke.mutate(id)}
                    >
                      <Ban />
                      {i18n.t("invitations.revoke")}
                    </ConfirmButton>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {invitations.isFetchNextPageError && (
        <Alert tone="danger" className="mt-3">
          {errorText(i18n, invitations.error)}
        </Alert>
      )}
      {invitations.hasNextPage && (
        <Button
          size="sm"
          variant="ghost"
          className="mt-3"
          disabled={invitations.isFetchingNextPage}
          onClick={() => void invitations.fetchNextPage()}
        >
          {i18n.t("invitations.more")}
        </Button>
      )}
    </PageSection>
  );
}
