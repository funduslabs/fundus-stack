// Row `action` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import {
  Alert,
  Badge,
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
} from "@funduslabs/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { errorText, isHidden } from "../../api/errorText.ts";
import type { ResourceObject } from "../../api/platformDocuments.ts";
import { writeDocument } from "../../api/platformDocuments.ts";
import { useCollection } from "../../api/useCollection.ts";
import { useScopedQueryKey } from "../../api/useScopedQueryKey.ts";
import { ConfirmButton } from "../../components/ConfirmButton.tsx";
import { useHost } from "../../host/HostContext.tsx";
import { formatDateTime } from "../../i18n/formatDateTime.ts";

/** Attributes of an authenticator app (`mfa-factors`). */
interface MfaFactorAttributes {
  readonly name: string;
  readonly status: "pending" | "active";
  readonly lastUsedAt: string | null;
  readonly createdAt: string;
}

/** Attributes of a browser session (`sessions`). */
interface SessionAttributes {
  readonly method: "email_code" | "sso";
  readonly current: boolean;
  readonly lastActiveAt: string;
  readonly userAgent: string | null;
  readonly ipAddress: string | null;
  readonly createdAt: string;
}

/** Attributes of a personal access token (`personal-access-tokens`). */
interface TokenAttributes {
  readonly name: string;
  readonly expiresAt: string | null;
  readonly lastUsedAt: string | null;
  readonly createdAt: string;
}

/** Props of `UserCredentials`. */
interface UserCredentialsProps {
  readonly userId: string;
  readonly name: string;
  /** Holds `platform.manage_users`. */
  readonly canManage: boolean;
  /** The page shows the signed-in user. */
  readonly self: boolean;
}

/**
 * A user's authenticator apps, browser sessions and personal access
 * tokens, shown to the user and to admins (`user#view_credentials`); a
 * section the platform does not answer for is left out. Admins
 * reset an authenticator app for a user who lost the device and end
 * sessions and tokens; the user ends their own.
 */
export function UserCredentials({ userId, name, canManage, self }: UserCredentialsProps) {
  const { i18n, fetch } = useHost();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  const base = `/api/platform/v1/organization/users/${userId}`;
  const factors = useCollection<MfaFactorAttributes>(["users", userId, "mfa"], `${base}/mfa`);
  const sessions = useCollection<SessionAttributes>(
    ["users", userId, "sessions"],
    `${base}/sessions?sort=-lastActiveAt`,
  );
  const tokens = useCollection<TokenAttributes>(
    ["users", userId, "tokens"],
    `${base}/tokens?sort=-createdAt`,
  );
  const canEnd = canManage || self;
  const act = useMutation({
    mutationFn: (input: { method: "POST" | "DELETE"; path: string; done: string }) =>
      writeDocument(fetch, input.method, input.path, input.method === "POST" ? { idempotent: true } : {}),
    onSuccess: (_, input) => toast.success(input.done),
    onError: (error) => toast.error(errorText(i18n, error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key("users", userId) }),
  });

  return (
    <>
      <CredentialSection
        title={i18n.t("credentials.mfaTitle")}
        description={i18n.t("credentials.mfaDescription")}
        query={factors}
        columns={[i18n.t("credentials.name"), i18n.t("users.status"), i18n.t("credentials.lastUsed")]}
        empty={i18n.t("credentials.noMfa")}
        row={({ attributes }) => [
          attributes.name,
          <Badge key="status" tone={attributes.status === "active" ? "success" : "neutral"}>
            {i18n.t(`credentials.mfaStatuses.${attributes.status}`)}
          </Badge>,
          formatDateTime(i18n.language, attributes.lastUsedAt),
        ]}
        action={
          canManage && !self
            ? ({ id, attributes }) => (
                <ConfirmButton
                  size="sm"
                  variant="ghost"
                  tone="danger"
                  disabled={act.isPending}
                  aria-label={i18n.t("credentials.resetFor", { name: attributes.name })}
                  title={i18n.t("credentials.resetTitle", { name })}
                  description={i18n.t("credentials.resetDescription")}
                  confirm={i18n.t("credentials.reset")}
                  onConfirm={() =>
                    act.mutate({
                      method: "POST",
                      path: `${base}/mfa/${id}/reset`,
                      done: i18n.t("credentials.resetDone", { name }),
                    })
                  }
                >
                  {i18n.t("credentials.reset")}
                </ConfirmButton>
              )
            : undefined
        }
      />
      <CredentialSection
        title={i18n.t("credentials.sessionsTitle")}
        description={i18n.t("credentials.sessionsDescription")}
        query={sessions}
        columns={[
          i18n.t("credentials.method"),
          i18n.t("credentials.lastActive"),
          i18n.t("credentials.address"),
          i18n.t("credentials.device"),
        ]}
        empty={i18n.t("credentials.noSessions")}
        row={({ attributes }) => [
          <span key="method" className="flex items-center gap-2">
            {i18n.t(`credentials.methods.${attributes.method}`)}
            {attributes.current && <Badge tone="data">{i18n.t("credentials.current")}</Badge>}
          </span>,
          formatDateTime(i18n.language, attributes.lastActiveAt),
          attributes.ipAddress ?? "–",
          <span key="device" className="block max-w-64 truncate" title={attributes.userAgent ?? undefined}>
            {attributes.userAgent ?? "–"}
          </span>,
        ]}
        action={
          canEnd
            ? ({ id, attributes }) =>
                attributes.current ? null : (
                  <ConfirmButton
                    size="sm"
                    variant="ghost"
                    tone="danger"
                    disabled={act.isPending}
                    aria-label={i18n.t("credentials.endSessionFor", {
                      time: formatDateTime(i18n.language, attributes.lastActiveAt),
                    })}
                    title={i18n.t("credentials.endSessionTitle")}
                    description={i18n.t("credentials.endSessionDescription", { name })}
                    confirm={i18n.t("credentials.endSession")}
                    onConfirm={() =>
                      act.mutate({
                        method: "DELETE",
                        path: `${base}/sessions/${id}`,
                        done: i18n.t("credentials.sessionEnded"),
                      })
                    }
                  >
                    {i18n.t("credentials.endSession")}
                  </ConfirmButton>
                )
            : undefined
        }
        actions={
          canManage && !self ? (
            <ConfirmButton
              size="sm"
              tone="danger"
              disabled={act.isPending}
              title={i18n.t("credentials.endAllTitle", { name })}
              description={i18n.t("credentials.endAllDescription")}
              confirm={i18n.t("credentials.endAll")}
              onConfirm={() =>
                act.mutate({
                  method: "DELETE",
                  path: `${base}/sessions`,
                  done: i18n.t("credentials.allEnded", { name }),
                })
              }
            >
              {i18n.t("credentials.endAll")}
            </ConfirmButton>
          ) : undefined
        }
      />
      <CredentialSection
        title={i18n.t("credentials.tokensTitle")}
        description={i18n.t("credentials.tokensDescription")}
        query={tokens}
        columns={[i18n.t("credentials.name"), i18n.t("credentials.lastUsed"), i18n.t("credentials.expires")]}
        empty={i18n.t("credentials.noTokens")}
        row={({ attributes }) => [
          attributes.name,
          formatDateTime(i18n.language, attributes.lastUsedAt),
          attributes.expiresAt === null
            ? i18n.t("credentials.never")
            : formatDateTime(i18n.language, attributes.expiresAt),
        ]}
        action={
          canEnd
            ? ({ id, attributes }) => (
                <ConfirmButton
                  size="sm"
                  variant="ghost"
                  tone="danger"
                  disabled={act.isPending}
                  aria-label={i18n.t("credentials.revokeTokenFor", { name: attributes.name })}
                  title={i18n.t("credentials.revokeTokenTitle", { name: attributes.name })}
                  description={i18n.t("credentials.revokeTokenDescription")}
                  confirm={i18n.t("credentials.revokeToken")}
                  onConfirm={() =>
                    act.mutate({
                      method: "DELETE",
                      path: `${base}/tokens/${id}`,
                      done: i18n.t("credentials.tokenRevoked", { name: attributes.name }),
                    })
                  }
                >
                  {i18n.t("credentials.revokeToken")}
                </ConfirmButton>
              )
            : undefined
        }
      />
    </>
  );
}

/** Props of `CredentialSection`. */
interface CredentialSectionProps<TAttributes> {
  readonly title: string;
  readonly description: string;
  readonly query: ReturnType<typeof useCollection<TAttributes>>;
  readonly columns: readonly string[];
  readonly empty: string;
  readonly row: (item: ResourceObject<TAttributes>) => readonly ReactNode[];
  /** The action of a row; none without the right to act. */
  readonly action?: ((item: ResourceObject<TAttributes>) => ReactNode) | undefined;
  /** Actions of the whole section. */
  readonly actions?: ReactNode;
}

/** A table of one kind of credential; nothing when the platform does not show it to the viewer. */
function CredentialSection<TAttributes>({
  title,
  description,
  query,
  columns,
  empty,
  row,
  action,
  actions,
}: CredentialSectionProps<TAttributes>) {
  const { i18n } = useHost();
  const items = query.data?.pages.flatMap((page) => page.data) ?? [];
  if (query.isError && items.length === 0 && isHidden(query.error)) return null;
  return (
    <PageSection title={title} description={description} actions={items.length > 0 ? actions : undefined}>
      {query.isError && items.length === 0 ? (
        <Alert tone="danger">{errorText(i18n, query.error)}</Alert>
      ) : items.length === 0 ? (
        <p className="text-fg-muted">{query.isPending ? i18n.t("common.loading") : empty}</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableCaption className="sr-only">{title}</TableCaption>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {columns.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
                {action && <TableHead className="text-end">{i18n.t("common.actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  {row(item).map((cell, index) => (
                    <TableCell key={columns[index]} className={index === 0 ? "font-medium" : "text-fg-muted"}>
                      {cell}
                    </TableCell>
                  ))}
                  {action && <TableCell className="text-end">{action(item)}</TableCell>}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {query.isFetchNextPageError && (
        <Alert tone="danger" className="mt-3">
          {errorText(i18n, query.error)}
        </Alert>
      )}
      {query.hasNextPage && (
        <Button
          size="sm"
          variant="ghost"
          className="mt-3"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {i18n.t("common.more")}
        </Button>
      )}
    </PageSection>
  );
}
