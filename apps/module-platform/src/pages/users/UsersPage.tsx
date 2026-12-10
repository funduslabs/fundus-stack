// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import type { User } from "@funduslabs/platform-sdk";
import { useUsers } from "@funduslabs/platform-sdk/react";
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  DataTableToolbar,
  type DataTableColumn,
  type DataTableSort,
  EmptyState,
  Input,
  Page,
  PageHeader,
  SegmentedControl,
  SegmentedControlItem,
  TableCellText,
} from "@funduslabs/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { errorText, isHidden } from "../../api/errorText.ts";
import { useHost } from "../../host/HostContext.tsx";
import { formatDateTime } from "../../i18n/formatDateTime.ts";
import { InvitationsSection } from "./InvitationsSection.tsx";
import { InviteUserDialog } from "./InviteUserDialog.tsx";
import { userStatusTone } from "./userStatusTone.ts";

/** Statuses the list can be filtered by. */
type StatusFilter = "all" | "active" | "deactivated";

/** Columns the platform sorts users by (`sort` of `GET /organization/users`). */
const SORTABLE = new Set(["displayName", "email", "lastSignInAt"]);

/**
 * The users of the organisation (`platform.view_directory`): search, a
 * status filter, sorting on the server and one more page at a time. With
 * `platform.manage_users` also the invite button and the pending
 * invitations. Whatever the API does not answer is not shown.
 */
export function UsersPage() {
  const { i18n, session } = useHost();
  const canManage = session.permissions.includes("platform.manage_users");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<DataTableSort | null>({ columnId: "displayName", direction: "asc" });
  const navigate = useNavigate();
  const search = useDeferredValue(query.trim());
  const users = useUsers({
    filter: {
      ...(search.length >= 2 ? { search } : {}),
      ...(status === "all" ? {} : { status: [status] }),
    },
    ...(sort === null ? {} : { sort: `${sort.direction === "desc" ? "-" : ""}${sort.columnId}` }),
  });
  const rows = users.data?.pages.flatMap((page) => page.items) ?? [];

  const columns: DataTableColumn<User>[] = [
    {
      id: "displayName",
      header: i18n.t("users.name"),
      sortable: true,
      cell: (user) => (
        <TableCellText
          title={
            <Link to={`/organization/users/${user.id}`} className="rounded-xs hover:underline focus-ring">
              {user.displayName}
            </Link>
          }
          description={user.email}
        />
      ),
    },
    {
      id: "status",
      header: i18n.t("users.status"),
      cell: (user) => (
        <Badge tone={userStatusTone(user.status)} dot>
          {i18n.t(`users.statuses.${user.status ?? "active"}`)}
        </Badge>
      ),
    },
    {
      id: "mfa",
      header: i18n.t("users.mfa"),
      cell: (user) => (
        <span className="text-fg-muted">
          {i18n.t(user.mfaEnabled === true ? "users.mfaOn" : "users.mfaOff")}
        </span>
      ),
    },
    {
      id: "lastSignInAt",
      header: i18n.t("users.lastSignIn"),
      sortable: true,
      align: "end",
      cell: (user) => (
        <span className="text-fg-muted">{formatDateTime(i18n.language, user.lastSignInAt)}</span>
      ),
    },
  ];

  if (users.isError && rows.length === 0 && isHidden(users.error)) {
    return (
      <Page>
        <PageHeader title={i18n.t("users.title")} />
        <EmptyState
          icon={<Users />}
          title={i18n.t("users.hiddenTitle")}
          description={i18n.t("users.hidden")}
        />
      </Page>
    );
  }

  return (
    <Page width="wide">
      <PageHeader
        title={i18n.t("users.title")}
        description={i18n.t("users.description", { tenant: session.tenant.name })}
        actions={canManage ? <InviteUserDialog /> : undefined}
      />
      <DataTableToolbar
        search={
          <Input
            size="sm"
            type="search"
            leading={<Search />}
            placeholder={i18n.t("users.search")}
            aria-label={i18n.t("users.search")}
            className="w-64"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        }
      >
        <SegmentedControl
          aria-label={i18n.t("users.filterStatus")}
          size="sm"
          value={status}
          onValueChange={(value) => setStatus(value as StatusFilter)}
        >
          <SegmentedControlItem value="all">{i18n.t("users.statuses.all")}</SegmentedControlItem>
          <SegmentedControlItem value="active">{i18n.t("users.statuses.active")}</SegmentedControlItem>
          <SegmentedControlItem value="deactivated">
            {i18n.t("users.statuses.deactivated")}
          </SegmentedControlItem>
        </SegmentedControl>
      </DataTableToolbar>
      <Card>
        {users.isError && rows.length === 0 ? (
          <Alert tone="danger" className="m-5">
            {errorText(i18n, users.error)}
          </Alert>
        ) : (
          <DataTable
            caption={i18n.t("users.title")}
            columns={columns}
            rows={rows}
            getRowId={(user) => user.id}
            onRowClick={(user) => void navigate({ to: `/organization/users/${user.id}` })}
            getRowLabel={(user) => user.displayName ?? user.id}
            sort={sort}
            onSortChange={(next) => setSort(next !== null && !SORTABLE.has(next.columnId) ? sort : next)}
            loading={users.isPending}
            labels={{ sortBy: (header) => i18n.t("users.sortBy", { column: header }) }}
            emptyState={
              <EmptyState
                icon={<Users />}
                title={i18n.t("users.empty")}
                description={i18n.t("users.emptyHint")}
              />
            }
          />
        )}
        {users.isFetchNextPageError && (
          <Alert tone="danger" className="m-5">
            {errorText(i18n, users.error)}
          </Alert>
        )}
        {users.hasNextPage && (
          <div className="flex justify-center border-t border-border-subtle px-5 py-3">
            <Button
              size="sm"
              variant="ghost"
              disabled={users.isFetchingNextPage}
              onClick={() => void users.fetchNextPage()}
            >
              {i18n.t("users.more")}
            </Button>
          </div>
        )}
      </Card>
      {canManage && <InvitationsSection />}
    </Page>
  );
}
