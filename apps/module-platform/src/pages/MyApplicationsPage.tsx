import { createPlatformFetch, isOwnOriginPath, type PlatformFetch } from "@funduslabs/module-sdk";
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
  AlertDialogTrigger,
  Badge,
  Button,
  DataTable,
  type DataTableColumn,
  EmptyState,
  Page,
  PageHeader,
  toast,
} from "@funduslabs/ui";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppWindow } from "lucide-react";
import { useMemo } from "react";
import { useHost } from "../host/HostContext.tsx";

/** An application the user authorised, as `GET /organization/users/{id}/applications` lists it. */
interface AuthorizedApplication {
  readonly id: string;
  readonly attributes: {
    readonly name: string;
    readonly applicationStatus: "active" | "blocked";
    readonly signIn: { readonly claims: readonly string[] } | null;
    readonly access: readonly { readonly product: string }[];
    readonly authorizedAt: string;
    readonly lastUsedAt: string | null;
  };
}

interface AuthorizedApplicationsPage {
  readonly data: readonly AuthorizedApplication[];
  readonly links?: { readonly next?: string | null };
}

const JSON_API = "application/vnd.api+json";

/**
 * "My applications" (`/account/applications`, ADR G-0012 §7.4): the
 * applications (OAuth clients such as MCP clients) the user allowed to act
 * as them, in which products, since when and when last used. Revoking one
 * withdraws its consents in every product and its tokens at once; the
 * application must ask again.
 */
export function MyApplicationsPage() {
  const { i18n, session, loaded, unavailable } = useHost();
  const fetch = useMemo(() => createPlatformFetch({ language: i18n.language }), [i18n.language]);
  const queryClient = useQueryClient();
  const userId = session.principal.id;
  const queryKey = ["platform", "users", userId, "applications"] as const;
  const applications = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => readPage(fetch, pageParam),
    initialPageParam: `/api/platform/v1/organization/users/${encodeURIComponent(userId)}/applications?page[size]=100&sort=-authorizedAt`,
    getNextPageParam: (page) => {
      const next = page.links?.next;
      return typeof next === "string" && isOwnOriginPath(next) ? next : undefined;
    },
  });
  const revoke = useMutation({
    mutationFn: (application: AuthorizedApplication) =>
      fetch(
        `/api/platform/v1/organization/users/${encodeURIComponent(userId)}/applications/${encodeURIComponent(application.id)}`,
        { method: "DELETE" },
      ),
    onSuccess: (_response, application) => {
      toast.success(i18n.t("myApplications.revoked", { application: application.attributes.name }));
    },
    onError: () => toast.error(i18n.t("myApplications.revokeFailed")),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const productNames = new Map(
    [...loaded, ...unavailable].map(({ product }) => [product.slug, i18n.pick(product.name)]),
  );
  const dates = new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" });
  const dateOf = (timestamp: string | null) =>
    timestamp === null ? i18n.t("myApplications.never") : dates.format(new Date(timestamp));

  const columns: DataTableColumn<AuthorizedApplication>[] = [
    {
      id: "name",
      header: i18n.t("myApplications.application"),
      cell: ({ attributes }) => (
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {attributes.name}
          {attributes.applicationStatus === "blocked" && (
            <Badge tone="warning">{i18n.t("myApplications.blocked")}</Badge>
          )}
        </span>
      ),
    },
    {
      id: "access",
      header: i18n.t("myApplications.access"),
      cell: ({ attributes }) => {
        const access = [
          ...attributes.access.map(({ product }) =>
            i18n.t("myApplications.actsIn", { product: productNames.get(product) ?? product }),
          ),
          ...(attributes.signIn === null ? [] : [i18n.t("myApplications.signIn")]),
        ];
        return (
          <ul className="flex flex-col gap-0.5">
            {access.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        );
      },
    },
    {
      id: "authorizedAt",
      header: i18n.t("myApplications.authorizedAt"),
      cell: ({ attributes }) => dateOf(attributes.authorizedAt),
    },
    {
      id: "lastUsedAt",
      header: i18n.t("myApplications.lastUsedAt"),
      cell: ({ attributes }) => dateOf(attributes.lastUsedAt),
    },
    {
      id: "actions",
      header: <span className="sr-only">{i18n.t("myApplications.actions")}</span>,
      align: "end",
      cell: (application) => (
        <RevokeButton
          name={application.attributes.name}
          pending={revoke.isPending && revoke.variables?.id === application.id}
          onConfirm={() => revoke.mutate(application)}
        />
      ),
    },
  ];
  const rows = applications.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <Page>
      <PageHeader title={i18n.t("myApplications.title")} description={i18n.t("myApplications.description")} />
      {applications.isError ? (
        <Alert tone="danger" role="alert">
          {i18n.t("myApplications.loadFailed")}
        </Alert>
      ) : (
        <DataTable
          caption={i18n.t("myApplications.title")}
          columns={columns}
          rows={rows}
          getRowId={(application) => application.id}
          getRowLabel={(application) => application.attributes.name}
          loading={applications.isPending}
          emptyState={
            <EmptyState
              icon={<AppWindow />}
              title={i18n.t("myApplications.empty")}
              description={i18n.t("myApplications.emptyDescription")}
            />
          }
        />
      )}
      {applications.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button loading={applications.isFetchingNextPage} onClick={() => void applications.fetchNextPage()}>
            {i18n.t("myApplications.more")}
          </Button>
        </div>
      )}
    </Page>
  );
}

/** Revoke, after the user confirmed it. */
function RevokeButton({
  name,
  pending,
  onConfirm,
}: {
  name: string;
  pending: boolean;
  onConfirm: () => void;
}) {
  const { i18n } = useHost();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          loading={pending}
          aria-label={i18n.t("myApplications.revokeOne", { application: name })}
        >
          {i18n.t("myApplications.revoke")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{i18n.t("myApplications.confirmTitle", { application: name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {i18n.t("myApplications.confirmDescription", { application: name })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("myApplications.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onConfirm}>
            {i18n.t("myApplications.revoke")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

async function readPage(fetch: PlatformFetch, path: string): Promise<AuthorizedApplicationsPage> {
  const response = await fetch(path, { headers: { accept: JSON_API } });
  return (await response.json()) as AuthorizedApplicationsPage;
}
