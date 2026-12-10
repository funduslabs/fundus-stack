import { FundusError } from "@funduslabs/core";
import type { Application, ApplicationFilter } from "@funduslabs/platform-sdk";
import { platformQueryKey, useApplications, usePlatformClient } from "@funduslabs/platform-sdk/react";
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  type DataTableColumn,
  type DataTableSort,
  EmptyState,
  Input,
  Page,
  PageHeader,
  SegmentedControl,
  SegmentedControlItem,
  toast,
} from "@funduslabs/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { AppWindow, Lock, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useHost } from "../host/HostContext.tsx";
import { useDebounced } from "../host/useDebounced.ts";
import { type Confirmation, ConfirmDialog } from "./ConfirmDialog.tsx";
import { errorTextOf } from "./errorTextOf.ts";
import { formatDate } from "./formatDate.ts";
import { patchVersioned, readVersioned, type Versioned } from "./versioned.ts";

type ApplicationAttributes = Omit<Application, "id">;

/** The permission to see, block and unblock the organization's OAuth applications (ADR G-0012 §7.4). */
export const MANAGE_APPLICATIONS = "platform.manage_applications";

type StatusView = "all" | "active" | "blocked";

/** Columns the platform sorts by (`sort` of `GET /organization/applications`). */
const SORTABLE = new Set(["clientName", "registeredAt", "lastUsedAt"]);

/**
 * The OAuth applications (MCP clients) that registered themselves with the
 * organization (`/organization/applications`): name and client id, status,
 * registration and last use, filtered by status and name and sorted by the
 * platform. Blocking revokes every user's authorisation and the tokens of
 * the application at once; unblocking restores nothing. Needs
 * `platform.manage_applications`; without it the page says so and reads
 * nothing.
 */
export function ApplicationsPage() {
  const { i18n, session } = useHost();
  return (
    <Page width="wide">
      <PageHeader
        title={i18n.t("applications.title")}
        description={i18n.t("applications.description", { tenant: session.tenant.name })}
      />
      {session.permissions.includes(MANAGE_APPLICATIONS) ? (
        <ApplicationsTable />
      ) : (
        <EmptyState
          icon={<Lock />}
          title={i18n.t("applications.noPermission")}
          description={i18n.t("applications.noPermissionDescription")}
        />
      )}
    </Page>
  );
}

function ApplicationsTable() {
  const { i18n, fetch } = useHost();
  const { tenantId, principalId } = usePlatformClient();
  const queryClient = useQueryClient();
  const [view, setView] = useState<StatusView>("all");
  const [search, setSearch] = useState("");
  useRequestedSearch(setSearch);
  const query = useDebounced(search.trim(), 300);
  const [sort, setSort] = useState<DataTableSort | null>({ columnId: "lastUsedAt", direction: "desc" });
  const [confirmation, setConfirmation] = useState<Confirmation>();
  const latestAction = useRef(0);
  const filter: ApplicationFilter = {
    ...(view === "all" ? {} : { status: [view] }),
    // The platform searches from two characters on.
    ...(query.length >= 2 ? { search: query } : {}),
  };
  const applications = useApplications({
    filter,
    pageSize: 50,
    ...(sort === null ? {} : { sort: `${sort.direction === "desc" ? "-" : ""}${sort.columnId}` }),
  });
  const rows = applications.data?.pages.flatMap((page) => page.items) ?? [];
  const filtered = view !== "all" || query.length >= 2;

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: platformQueryKey({ tenantId, principalId }, "applications") });

  /**
   * Reads the application again with its `ETag` and asks, naming it by
   * name, client id and redirect hosts: registration is open, so two
   * applications can share a name (ADR G-0012 §7.4). The change is sent
   * with `If-Match` of what the question showed.
   */
  const confirm = async (shown: Application) => {
    const path = `/api/platform/v1/organization/applications/${encodeURIComponent(shown.id)}`;
    const ticket = ++latestAction.current;
    let current: Versioned<ApplicationAttributes>;
    try {
      current = await readVersioned<ApplicationAttributes>(fetch, path);
    } catch (error) {
      if (ticket !== latestAction.current) return;
      toast.error(errorTextOf(error, i18n));
      return refresh();
    }
    // Only the latest click may ask: an earlier read that answers late is dropped.
    if (ticket !== latestAction.current) return;
    if (current.attributes.status !== shown.status) {
      toast.error(i18n.t("admin.errors.conflict"));
      return refresh();
    }
    const application = { id: shown.id, ...current.attributes };
    const name = application.clientName ?? application.id;
    const block = application.status !== "blocked";
    const action = block ? "block" : "unblock";
    const hosts = redirectHostsOf(application);
    setConfirmation({
      title: i18n.t(`applications.${action}Title`, { name }),
      description: i18n.t(`applications.${action}Description`, { name }),
      details: [
        i18n.t("applications.clientId", { id: application.id }),
        ...(hosts.length === 0 ? [] : [i18n.t("applications.redirectsTo", { hosts: hosts.join(", ") })]),
      ],
      confirm: i18n.t(`applications.${action}`),
      danger: block,
      run: async () => {
        const attributes = { status: block ? "blocked" : "active" };
        const send = (etag: string) =>
          patchVersioned(fetch, { path, type: "applications", id: application.id, etag, attributes });
        try {
          try {
            await send(current.etag);
          } catch (error) {
            // An application in use changes its last use (and ETag) all the time: send
            // once more when nothing the question showed changed, else ask again.
            if (!(error instanceof FundusError && error.status === 412)) throw error;
            const again = await readVersioned<ApplicationAttributes>(fetch, path);
            if (identityOf(again.attributes) !== identityOf(current.attributes)) throw error;
            await send(again.etag);
          }
          toast.success(i18n.t(`applications.${action}Done`, { name }));
        } catch (error) {
          toast.error(errorTextOf(error, i18n));
        }
        await refresh();
      },
    });
  };

  const columns: DataTableColumn<Application>[] = [
    {
      id: "clientName",
      header: i18n.t("applications.name"),
      sortable: true,
      cell: (application) => (
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{application.clientName ?? application.id}</span>
          <span className="truncate font-mono text-xs text-fg-muted">{application.id}</span>
          {redirectHostsOf(application).length > 0 && (
            <span className="truncate text-xs text-fg-muted">
              {i18n.t("applications.redirectsTo", { hosts: redirectHostsOf(application).join(", ") })}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: i18n.t("applications.status"),
      cell: (application) =>
        application.status === "blocked" ? (
          <Badge tone="danger" dot>
            {i18n.t("applications.blocked")}
          </Badge>
        ) : (
          <Badge tone="success" dot>
            {i18n.t("applications.active")}
          </Badge>
        ),
    },
    {
      id: "registeredAt",
      header: i18n.t("applications.registeredAt"),
      sortable: true,
      cell: (application) => (
        <span className="text-fg-muted">{formatDate(i18n.language, application.registeredAt)}</span>
      ),
    },
    {
      id: "lastUsedAt",
      header: i18n.t("applications.lastUsedAt"),
      sortable: true,
      cell: (application) => (
        <span className="text-fg-muted">
          {application.lastUsedAt == null
            ? i18n.t("applications.never")
            : formatDate(i18n.language, application.lastUsedAt, true)}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">{i18n.t("applications.actions")}</span>,
      align: "end",
      cell: (application) => {
        const name = application.clientName ?? application.id;
        const block = application.status !== "blocked";
        return (
          <Button
            size="sm"
            variant={block ? "secondary" : "ghost"}
            aria-label={i18n.t(block ? "applications.blockLabel" : "applications.unblockLabel", { name })}
            onClick={() => void confirm(application)}
          >
            {i18n.t(block ? "applications.block" : "applications.unblock")}
          </Button>
        );
      },
    },
  ];

  // Without any page; a failed further page keeps the rows it has (below).
  if (applications.isError && applications.data === undefined) {
    return (
      <Alert
        tone="danger"
        title={i18n.t("applications.loadFailed")}
        actions={
          <Button size="sm" onClick={() => void applications.refetch()}>
            {i18n.t("admin.retry")}
          </Button>
        }
      />
    );
  }
  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle px-5 py-3">
          <SegmentedControl
            aria-label={i18n.t("applications.filterLabel")}
            size="sm"
            value={view}
            onValueChange={(value) => setView(value as StatusView)}
          >
            <SegmentedControlItem value="all">{i18n.t("applications.all")}</SegmentedControlItem>
            <SegmentedControlItem value="active">{i18n.t("applications.active")}</SegmentedControlItem>
            <SegmentedControlItem value="blocked">{i18n.t("applications.blocked")}</SegmentedControlItem>
          </SegmentedControl>
          <Input
            size="sm"
            type="search"
            leading={<Search />}
            placeholder={i18n.t("applications.search")}
            // Focus goes here when a change removed the row whose button opened a question.
            data-return-focus
            aria-label={i18n.t("applications.search")}
            className="w-56"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <DataTable
          caption={i18n.t("applications.caption")}
          columns={columns}
          rows={rows}
          getRowId={(application) => application.id}
          getRowLabel={(application) => application.clientName ?? application.id}
          sort={sort}
          onSortChange={(next) => setSort(next !== null && !SORTABLE.has(next.columnId) ? null : next)}
          loading={applications.isPending}
          labels={{ sortBy: (header) => i18n.t("applications.sortBy", { column: header }) }}
          emptyState={
            <EmptyState
              icon={<AppWindow />}
              title={i18n.t(filtered ? "applications.noMatch" : "applications.empty")}
              description={filtered ? undefined : i18n.t("applications.emptyDescription")}
            />
          }
        />
      </Card>
      {applications.isFetchNextPageError && (
        <Alert
          tone="danger"
          className="mt-4"
          title={i18n.t("applications.loadMoreFailed")}
          actions={
            <Button size="sm" onClick={() => void applications.fetchNextPage()}>
              {i18n.t("admin.retry")}
            </Button>
          }
        />
      )}
      {applications.hasNextPage && !applications.isFetchNextPageError && (
        <div className="mt-4 flex justify-center">
          <Button loading={applications.isFetchingNextPage} onClick={() => void applications.fetchNextPage()}>
            {i18n.t("applications.loadMore")}
          </Button>
        </div>
      )}
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(undefined)} />
    </>
  );
}

/** The hosts an application redirects to, which tell look-alike applications apart. */
function redirectHostsOf(application: Application): string[] {
  const hosts = (application.redirectUris ?? []).flatMap((uri) => {
    try {
      const url = new URL(uri);
      // Native apps redirect to their own scheme (`com.example.app:/callback`).
      return [url.host === "" ? url.protocol : url.host];
    } catch {
      return [];
    }
  });
  return [...new Set(hosts)];
}

/** What a block or unblock question names: status, name and where the application redirects. */
function identityOf(application: ApplicationAttributes): string {
  return JSON.stringify([application.status, application.clientName, application.redirectUris]);
}

/**
 * Hands `?search=<text>` to `onSearch` and removes it from the address: the
 * command menu opens an application this way, as applications have no page
 * of their own.
 */
function useRequestedSearch(onSearch: (search: string) => void): void {
  const requested = useSearch({
    strict: false,
    select: (params: Record<string, unknown>) => params["search"],
  });
  const navigate = useNavigate();
  useEffect(() => {
    if (requested === undefined) return;
    onSearch(String(requested));
    void navigate({
      to: ".",
      search: ({ search: _requested, ...rest }: Record<string, unknown>) => rest,
      replace: true,
    });
  }, [requested, onSearch, navigate]);
}
