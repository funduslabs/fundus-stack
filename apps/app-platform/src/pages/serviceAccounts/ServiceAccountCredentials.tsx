// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import type { ServiceAccountCredential, ServiceAccount } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  usePlatformClient,
  useServiceAccountCredentials,
  valueOrThrow,
} from "@fundusstack/platform-sdk/react";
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
  type IDataTableColumn,
  EmptyState,
  PageSection,
  toast,
} from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileKey, KeyRound, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { errorText } from "../../services/errorText.ts";
import { formatDate } from "../../services/formatDate.ts";
import { useHost } from "../../providers/HostProvider.tsx";
import { useReturnFocus } from "../../hooks/useReturnFocus.ts";
import { CreateCredentialDialog } from "./CreateCredentialDialog.tsx";

/**
 * The client credentials of a service account that are not revoked, never
 * a secret's value: create a client secret (shown once), register a public
 * key for `private_key_jwt`, and revoke either.
 */
export function ServiceAccountCredentials({
  serviceAccount,
  canManage,
}: {
  serviceAccount: ServiceAccount;
  canManage: boolean;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const credentials = useServiceAccountCredentials(serviceAccount.id);
  const [creating, setCreating] = useState<"secret" | "key" | null>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  // A revoked credential's row is gone; focus goes to "Create secret".
  const returnFocus = useReturnFocus(createButton);
  const [revoking, setRevoking] = useState<ServiceAccountCredential | null>(null);
  const revoke = useMutation({
    mutationFn: (credential: ServiceAccountCredential) =>
      client.serviceAccounts.credentials
        .revoke({
          serviceAccountId: serviceAccount.id,
          credentialId: credential.id,
        })
        .then(valueOrThrow),
    onSuccess: async (_result, credential) => {
      await queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", "credentials", serviceAccount.id),
      });
      toast(i18n.t("serviceAccounts.credentials.revoked", { name: credential.name }), { variant: "success" });
    },
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: () => setRevoking(null),
  });
  const rows = credentials.data?.pages.flatMap((page) => page.items) ?? [];
  const columns: IDataTableColumn<ServiceAccountCredential>[] = [
    {
      id: "name",
      header: i18n.t("serviceAccounts.credentials.columns.name"),
      cell: (credential) => (
        <span className="flex flex-col">
          <span className="font-medium">{credential.name}</span>
          <span className="font-mono text-xs text-fg-muted">{credential.id}</span>
        </span>
      ),
    },
    {
      id: "kind",
      header: i18n.t("serviceAccounts.credentials.columns.kind"),
      cell: (credential) => (
        <span className="text-fg-muted">
          {i18n.t(`serviceAccounts.credentials.kinds.${credential.kind ?? "secret"}`)}
        </span>
      ),
    },
    {
      id: "createdAt",
      header: i18n.t("serviceAccounts.credentials.columns.created"),
      cell: (credential) => (
        <span className="text-fg-muted">{formatDate(i18n, credential.createdAt, "")}</span>
      ),
    },
    {
      id: "lastUsedAt",
      header: i18n.t("serviceAccounts.credentials.columns.lastUsed"),
      cell: (credential) => (
        <span className="text-fg-muted">
          {formatDate(i18n, credential.lastUsedAt, i18n.t("serviceAccounts.credentials.neverUsed"))}
        </span>
      ),
    },
    ...(canManage
      ? [
          {
            id: "actions",
            header: <span className="sr-only">{i18n.t("common.actions")}</span>,
            align: "end",
            cell: (credential) => (
              <Button
                size="sm"
                variant="danger-ghost"
                aria-label={i18n.t("serviceAccounts.credentials.revokeLabel", { name: credential.name })}
                onClick={(event) => {
                  returnFocus.remember(event.currentTarget);
                  setRevoking(credential);
                }}
              >
                {i18n.t("serviceAccounts.credentials.revoke")}
              </Button>
            ),
          } satisfies IDataTableColumn<ServiceAccountCredential>,
        ]
      : []),
  ];

  return (
    <PageSection
      title={i18n.t("serviceAccounts.credentials.title")}
      description={i18n.t("serviceAccounts.credentials.description")}
      actions={
        canManage && (
          <>
            <Button
              size="sm"
              onClick={(event) => {
                returnFocus.remember(event.currentTarget);
                setCreating("key");
              }}
            >
              <FileKey /> {i18n.t("serviceAccounts.credentials.registerKey")}
            </Button>
            <Button
              ref={createButton}
              size="sm"
              onClick={(event) => {
                returnFocus.remember(event.currentTarget);
                setCreating("secret");
              }}
            >
              <Plus /> {i18n.t("serviceAccounts.credentials.create")}
            </Button>
          </>
        )
      }
    >
      {credentials.isError ? (
        <Alert tone="danger">{errorText(i18n, credentials.error)}</Alert>
      ) : (
        <Card>
          <DataTable
            caption={i18n.t("serviceAccounts.credentials.caption", { name: serviceAccount.name })}
            columns={columns}
            rows={rows}
            getRowId={(credential) => credential.id}
            isLoading={credentials.isPending}
            loadingRowCount={2}
            emptyState={
              <EmptyState
                icon={<KeyRound />}
                title={i18n.t("serviceAccounts.credentials.empty")}
                description={i18n.t("serviceAccounts.credentials.emptyDescription")}
              />
            }
          />
          {credentials.hasNextPage && (
            <div className="flex justify-center border-t border-border-subtle p-3">
              <Button
                size="sm"
                variant="ghost"
                disabled={credentials.isFetchingNextPage}
                onClick={() => void credentials.fetchNextPage()}
              >
                {i18n.t("common.loadMore")}
              </Button>
            </div>
          )}
        </Card>
      )}
      {creating !== null && (
        <CreateCredentialDialog
          serviceAccount={serviceAccount}
          kind={creating}
          onClose={() => setCreating(null)}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        />
      )}
      <AlertDialog open={revoking !== null} onOpenChange={(open) => !open && setRevoking(null)}>
        <AlertDialogContent onCloseAutoFocus={returnFocus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {i18n.t("serviceAccounts.credentials.revokeTitle", { name: revoking?.name ?? "" })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {i18n.t("serviceAccounts.credentials.revokeDescription")}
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
              {i18n.t("serviceAccounts.credentials.revoke")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageSection>
  );
}
