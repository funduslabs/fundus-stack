// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import type { ApiToken, ServiceAccount } from "@funduslabs/platform-sdk";
import { platformQueryKey, usePlatformClient, useServiceAccountTokens } from "@funduslabs/platform-sdk/react";
import {
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  DataTable,
  type DataTableColumn,
  EmptyState,
  PageSection,
  toast,
} from "@funduslabs/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { errorText } from "../../api/errorText.ts";
import { formatDate } from "../../i18n/formatDate.ts";
import { useHost } from "../../host/HostContext.tsx";
import { useReturnFocus } from "../../host/useReturnFocus.ts";
import { CreateTokenDialog } from "./CreateTokenDialog.tsx";

/**
 * The API tokens of a service account that are not revoked, never their
 * secrets: create one (the secret is shown once) and revoke one.
 */
export function ServiceAccountTokens({
  serviceAccount,
  canManage,
}: {
  serviceAccount: ServiceAccount;
  canManage: boolean;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const tokens = useServiceAccountTokens(serviceAccount.id);
  const [creating, setCreating] = useState(false);
  const createButton = useRef<HTMLButtonElement>(null);
  // A revoked token's row is gone; focus goes to "Create token".
  const returnFocus = useReturnFocus(createButton);
  const [revoking, setRevoking] = useState<ApiToken | null>(null);
  const revoke = useMutation({
    mutationFn: (token: ApiToken) =>
      client.serviceAccounts.tokens.revoke({ serviceAccountId: serviceAccount.id, tokenId: token.id }),
    onSuccess: async (_result, token) => {
      await queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", "tokens", serviceAccount.id),
      });
      toast.success(i18n.t("serviceAccounts.tokens.revoked", { name: token.name }));
    },
    onError: (error) => toast.error(errorText(i18n, error)),
    onSettled: () => setRevoking(null),
  });
  const never = i18n.t("serviceAccounts.never");
  const rows = tokens.data?.pages.flatMap((page) => page.items) ?? [];
  const columns: DataTableColumn<ApiToken>[] = [
    {
      id: "name",
      header: i18n.t("serviceAccounts.tokens.columns.name"),
      cell: (token) => (
        <span className="flex flex-col">
          <span className="font-medium">{token.name}</span>
          <span className="font-mono text-xs text-fg-muted">{token.id}</span>
        </span>
      ),
    },
    {
      id: "createdAt",
      header: i18n.t("serviceAccounts.tokens.columns.created"),
      cell: (token) => <span className="text-fg-muted">{formatDate(i18n, token.createdAt, "")}</span>,
    },
    {
      id: "lastUsedAt",
      header: i18n.t("serviceAccounts.tokens.columns.lastUsed"),
      cell: (token) => (
        <span className="text-fg-muted">
          {formatDate(i18n, token.lastUsedAt, i18n.t("serviceAccounts.tokens.neverUsed"))}
        </span>
      ),
    },
    {
      id: "expiresAt",
      header: i18n.t("serviceAccounts.tokens.columns.expires"),
      cell: (token) => <span className="text-fg-muted">{formatDate(i18n, token.expiresAt, never)}</span>,
    },
    ...(canManage
      ? [
          {
            id: "actions",
            header: <span className="sr-only">{i18n.t("common.actions")}</span>,
            align: "end",
            cell: (token) => (
              <Button
                size="sm"
                variant="ghost"
                aria-label={i18n.t("serviceAccounts.tokens.revokeLabel", { name: token.name })}
                onClick={(event) => {
                  returnFocus.remember(event.currentTarget);
                  setRevoking(token);
                }}
              >
                {i18n.t("serviceAccounts.tokens.revoke")}
              </Button>
            ),
          } satisfies DataTableColumn<ApiToken>,
        ]
      : []),
  ];

  return (
    <PageSection
      title={i18n.t("serviceAccounts.tokens.title")}
      description={i18n.t("serviceAccounts.tokens.description")}
      actions={
        canManage && (
          <Button
            ref={createButton}
            size="sm"
            onClick={(event) => {
              returnFocus.remember(event.currentTarget);
              setCreating(true);
            }}
          >
            <Plus /> {i18n.t("serviceAccounts.tokens.create")}
          </Button>
        )
      }
    >
      {tokens.isError ? (
        <Alert tone="danger">{errorText(i18n, tokens.error)}</Alert>
      ) : (
        <Card className="overflow-hidden">
          <DataTable
            caption={i18n.t("serviceAccounts.tokens.caption", { name: serviceAccount.name })}
            columns={columns}
            rows={rows}
            getRowId={(token) => token.id}
            loading={tokens.isPending}
            loadingRowCount={2}
            emptyState={
              <EmptyState
                icon={<KeyRound />}
                title={i18n.t("serviceAccounts.tokens.empty")}
                description={i18n.t("serviceAccounts.tokens.emptyDescription")}
              />
            }
          />
          {tokens.hasNextPage && (
            <div className="flex justify-center border-t border-border-subtle p-3">
              <Button
                size="sm"
                variant="ghost"
                disabled={tokens.isFetchingNextPage}
                onClick={() => void tokens.fetchNextPage()}
              >
                {i18n.t("common.loadMore")}
              </Button>
            </div>
          )}
        </Card>
      )}
      {creating && (
        <CreateTokenDialog
          serviceAccount={serviceAccount}
          onClose={() => setCreating(false)}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        />
      )}
      <AlertDialog open={revoking !== null} onOpenChange={(open) => !open && setRevoking(null)}>
        <AlertDialogContent onCloseAutoFocus={returnFocus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {i18n.t("serviceAccounts.tokens.revokeTitle", { name: revoking?.name ?? "" })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {i18n.t("serviceAccounts.tokens.revokeDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{i18n.t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="danger"
              disabled={revoke.isPending}
              onClick={(event) => {
                // Stays open until the platform answered.
                event.preventDefault();
                if (revoking !== null) revoke.mutate(revoking);
              }}
            >
              {i18n.t("serviceAccounts.tokens.revoke")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageSection>
  );
}
