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
  DataTableFilter,
  DataTableToolbar,
  type DataTableColumn,
  type DataTableSort,
  EmptyState,
  Input,
  Page,
  PageHeader,
  StatusIndicator,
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
const STATUSES = ["active", "deactivated"] as const;

/** Columns the platform sorts users by (`sort` of `GET /organization/users`). */
const SORTABLE = new Set(["displayName", "email", "lastSignInAt"]);

/**
 * The users of the organisation (`platform.view_directory`): search, a
 * status filter, whether they sign in with an authenticator app, sorting on the server and one more page at a time. With
 * `platform.manage_users` also the invite button and the pending
 * invitations. Whatever the API does not answer is not shown.
 */
export function UsersPage() {
  const { i18n, session } = useHost();
  const canManage = session.permissions.includes("platform.manage_users");
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<string[]>([]);
  const [sort, setSort] = useState<DataTableSort | null>({ columnId: "displayName", direction: "asc" });
  const navigate = useNavigate();
  const search = useDeferredValue(query.trim());
  const users = useUsers({
    filter: {
      ...(search.length >= 2 ? { search } : {}),
      ...(statuses.length === 0 ? {} : { status: statuses as (typeof STATUSES)[number][] }),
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
      cell: (user) => <MfaStatus enabled={user.mfaEnabled === true} />,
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
    <Page>
      <PageHeader title={i18n.t("users.title")} actions={canManage ? <InviteUserDialog /> : undefined} />
      <DataTableToolbar
        search={
          <Input
            type="search"
            leading={<Search />}
            placeholder={i18n.t("users.search")}
            aria-label={i18n.t("users.search")}
            className="w-full sm:w-sm"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        }
      >
        <DataTableFilter
          groups={[
            {
              id: "status",
              label: i18n.t("users.status"),
              options: STATUSES.map((value) => ({ value, label: i18n.t(`users.statuses.${value}`) })),
              value: statuses,
              onValueChange: setStatuses,
            },
          ]}
          labels={{
            trigger: i18n.t("filters.trigger"),
            clear: i18n.t("filters.clear"),
            remove: (group) => i18n.t("filters.remove", { group }),
          }}
        />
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

/** Whether a user signs in with an authenticator app as well as the email code. */
export function MfaStatus({ enabled }: { enabled: boolean }) {
  const { i18n } = useHost();
  return (
    <StatusIndicator
      tone={enabled ? "success" : "neutral"}
      size="sm"
      className={enabled ? undefined : "text-fg-muted"}
    >
      {i18n.t(enabled ? "users.mfaOn" : "users.mfaOff")}
    </StatusIndicator>
  );
}
