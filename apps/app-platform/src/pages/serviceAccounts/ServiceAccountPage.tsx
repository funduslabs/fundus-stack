import { FundusError } from "@fundusstack/core";
import type { ServiceAccount, ServiceAccountChanges } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  usePlatformClient,
  useServiceAccount,
  useUser,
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
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Code,
  CopyButton,
  DescriptionList,
  Page,
  PageHeader,
  PageSection,
  Skeleton,
  toast,
} from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { errorText } from "../../services/errorText.ts";
import { formatDate } from "../../services/formatDate.ts";
import { useHost } from "../../providers/HostProvider.tsx";
import { useHolds } from "../../hooks/useHolds.ts";
import { useReturnFocus } from "../../hooks/useReturnFocus.ts";
import { NotFoundPage } from "../NotFoundPage.tsx";
import { ServiceAccountAccess } from "./ServiceAccountAccess.tsx";
import { serviceAccountStatus } from "./serviceAccountStatus.ts";
import { ServiceAccountStatusBadge } from "./ServiceAccountStatusBadge.tsx";
import { ServiceAccountCredentials } from "./ServiceAccountCredentials.tsx";

/** What the page asks to confirm. */
type Confirming = "suspend" | "delete" | null;

/**
 * `/organization/service-accounts/$serviceAccountId`: one service account,
 * its owner and expiry, suspending, reactivating and deleting it, its
 * client credentials, and the roles and permissions given to it.
 */
export function ServiceAccountPage() {
  const { serviceAccountId } = useParams({ strict: false });
  const { i18n } = useHost();
  const account = useServiceAccount(serviceAccountId);
  if (account.isPending) {
    return (
      <Page>
        <Skeleton className="h-10 w-64" />
      </Page>
    );
  }
  if (account.isError) {
    if (account.error instanceof FundusError && account.error.code === "not_found") return <NotFoundPage />;
    return (
      <Page>
        <Alert
          tone="danger"
          actions={<Button onClick={() => void account.refetch()}>{i18n.t("common.retry")}</Button>}
        >
          {errorText(i18n, account.error)}
        </Alert>
      </Page>
    );
  }
  return <ServiceAccountDetails serviceAccount={account.data} />;
}

function ServiceAccountDetails({ serviceAccount }: { serviceAccount: ServiceAccount }) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const canManage = useHolds("platform.manage_service_accounts");
  const canViewAccess = useHolds("platform.view_access");
  const canManageAccess = useHolds("platform.manage_access");
  const owner = useUser(serviceAccount.ownerId);
  const [confirming, setConfirming] = useState<Confirming>(null);
  // "Suspend" becomes "Reactivate"; focus goes to whichever is shown.
  const statusButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useReturnFocus(statusButton);
  const status = serviceAccountStatus(serviceAccount);
  const itemKey = platformQueryKey(scope, "serviceAccounts", "get", serviceAccount.id);
  /** The list reads again when it is shown; this account only when it is unknown how it is now. */
  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
  const update = useMutation({
    mutationFn: (changes: ServiceAccountChanges) =>
      client.serviceAccounts.update({ serviceAccount, changes }).then(valueOrThrow),
    onSuccess: async (updated) => {
      // A read still on its way would show the account as it was.
      await queryClient.cancelQueries({ queryKey: itemKey });
      queryClient.setQueryData(itemKey, updated);
      await invalidateList();
      const key = updated.status === "suspended" ? "suspended" : "reactivated";
      toast(i18n.t(`serviceAccounts.detail.${key}`, { name: updated.name }), { variant: "success" });
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      await queryClient.invalidateQueries({ queryKey: itemKey });
    },
    onSettled: () => setConfirming(null),
  });
  const remove = useMutation({
    mutationFn: () => client.serviceAccounts.delete(serviceAccount).then(valueOrThrow),
    onSuccess: async () => {
      toast(i18n.t("serviceAccounts.detail.deleted", { name: serviceAccount.name }), { variant: "success" });
      await invalidateList();
      await navigate({ to: "/organization/service-accounts" });
      queryClient.removeQueries({ queryKey: itemKey });
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      setConfirming(null);
      await queryClient.invalidateQueries({ queryKey: itemKey });
    },
  });
  const never = i18n.t("serviceAccounts.never");

  return (
    <Page>
      <PageHeader
        back={{
          label: i18n.t("serviceAccounts.title"),
          link: <Link to="/organization/service-accounts" />,
        }}
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/organization/service-accounts">{i18n.t("serviceAccounts.title")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{serviceAccount.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        title={serviceAccount.name}
        description={serviceAccount.description === "" ? undefined : serviceAccount.description}
        actions={
          canManage && (
            <>
              {status === "active" && (
                <Button
                  ref={statusButton}
                  onClick={(event) => {
                    returnFocus.remember(event.currentTarget);
                    setConfirming("suspend");
                  }}
                >
                  {i18n.t("serviceAccounts.detail.suspend")}
                </Button>
              )}
              {status === "suspended" && (
                <Button
                  ref={statusButton}
                  disabled={update.isPending}
                  onClick={() => update.mutate({ status: "active" })}
                >
                  {i18n.t("serviceAccounts.detail.reactivate")}
                </Button>
              )}
              <Button
                variant="danger"
                onClick={(event) => {
                  returnFocus.remember(event.currentTarget);
                  setConfirming("delete");
                }}
              >
                {i18n.t("serviceAccounts.detail.delete")}
              </Button>
            </>
          )
        }
      />
      <PageSection title={i18n.t("serviceAccounts.detail.overview")}>
        {status === "expired" && (
          <Alert tone="warning" className="mb-5">
            {i18n.t("serviceAccounts.detail.expiredNotice")}
          </Alert>
        )}
        <DescriptionList
          items={[
            {
              key: "status",
              term: i18n.t("serviceAccounts.columns.status"),
              details: <ServiceAccountStatusBadge serviceAccount={serviceAccount} />,
            },
            {
              key: "id",
              term: i18n.t("serviceAccounts.detail.id"),
              details: (
                <span className="flex items-center gap-1">
                  <Code>{serviceAccount.id}</Code>
                  <CopyButton
                    value={serviceAccount.id}
                    label={i18n.t("serviceAccounts.detail.copyId")}
                    copiedLabel={i18n.t("serviceAccounts.credentials.copied")}
                    failedLabel={i18n.t("serviceAccounts.credentials.copyFailed")}
                    className="size-7"
                  />
                </span>
              ),
            },
            {
              key: "owner",
              term: i18n.t("serviceAccounts.columns.owner"),
              details: owner.data?.displayName ?? serviceAccount.ownerId ?? "",
            },
            {
              key: "expiresAt",
              term: i18n.t("serviceAccounts.columns.expires"),
              details: formatDate(i18n, serviceAccount.expiresAt, never),
            },
            {
              key: "createdAt",
              term: i18n.t("serviceAccounts.columns.created"),
              details: formatDate(i18n, serviceAccount.createdAt, ""),
            },
          ]}
        />
      </PageSection>
      {canManage && <ServiceAccountCredentials serviceAccount={serviceAccount} canManage={canManage} />}
      {canViewAccess && <ServiceAccountAccess serviceAccount={serviceAccount} canManage={canManageAccess} />}
      <AlertDialog open={confirming !== null} onOpenChange={(open) => !open && setConfirming(null)}>
        <AlertDialogContent onCloseAutoFocus={returnFocus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {i18n.t(`serviceAccounts.detail.${confirming ?? "suspend"}Title`, {
                name: serviceAccount.name,
              })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {i18n.t(`serviceAccounts.detail.${confirming ?? "suspend"}Description`)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{i18n.t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="danger"
              disabled={update.isPending || remove.isPending}
              onClick={(event) => {
                // Stays open until the platform answered.
                event.preventDefault();
                if (confirming === "delete") remove.mutate();
                else update.mutate({ status: "suspended" });
              }}
            >
              {i18n.t(`serviceAccounts.detail.${confirming ?? "suspend"}`)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Page>
  );
}
