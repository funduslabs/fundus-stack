// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import { defineRoutes, type ModuleRoutes, usePlatform } from "@funduslabs/module-sdk";
import {
  Badge,
  type BadgeProps,
  DataTable,
  type DataTableColumn,
  Page,
  PageHeader,
  TableCellText,
} from "@funduslabs/ui";
import { createRoute, redirect } from "@tanstack/react-router";
import type { ReactNode } from "react";

type Text = { en: string; de: string };
type Row = Record<string, string>;
type Tone = NonNullable<BadgeProps["tone"]>;

/** A list page of a mock product: a table of made-up rows. */
export interface MockPage {
  /** The page's own path below the product, e.g. `notebooks`. */
  readonly path: string;
  readonly title: Text;
  readonly columns: readonly { readonly id: string; readonly header: Text }[];
  readonly rows: readonly Row[];
  /** The column whose value is a status, and the tone of each value. */
  readonly status?: { readonly column: string; readonly tones: Readonly<Record<string, Tone>> };
  /** The column shown as a quieter line under the first one. */
  readonly subline?: string;
}

const keyOf = (page: MockPage) => page.path.replaceAll("/", "_");

/** The translations of the pages' titles and headers, as a product ships them. */
function translationsOf(pages: readonly MockPage[], language: keyof Text) {
  return Object.fromEntries(
    pages.map((page) => [
      keyOf(page),
      {
        title: page.title[language],
        columns: Object.fromEntries(page.columns.map((column) => [column.id, column.header[language]])),
      },
    ]),
  );
}

/** A page of a mock product, with `children` below its table (e.g. a dialog). */
export function MockListPage({ page, children }: { page: MockPage; children?: ReactNode }) {
  const { i18n } = usePlatform();
  const key = keyOf(page);
  const [first, ...rest] = page.columns.filter((column) => column.id !== page.subline);
  const columns: DataTableColumn<Row>[] = [
    ...(first === undefined
      ? []
      : [
          {
            id: first.id,
            header: i18n.t(`${key}.columns.${first.id}`),
            cell: (row: Row) => (
              <TableCellText
                title={row[first.id]}
                description={page.subline === undefined ? undefined : row[page.subline]}
              />
            ),
          },
        ]),
    ...rest.map((column) => ({
      id: column.id,
      header: i18n.t(`${key}.columns.${column.id}`),
      cell: (row: Row) => {
        const value = row[column.id] ?? "";
        const tone = page.status?.column === column.id ? page.status.tones[value] : undefined;
        return tone === undefined ? (
          <span className="text-fg-muted">{value}</span>
        ) : (
          <Badge tone={tone} dot>
            {value}
          </Badge>
        );
      },
    })),
  ];
  return (
    <Page>
      <PageHeader title={i18n.t(`${key}.title`)} />
      <DataTable
        caption={i18n.t(`${key}.title`)}
        columns={columns}
        rows={page.rows}
        getRowId={(row) => row[first?.id ?? ""] ?? ""}
      />
      {children}
    </Page>
  );
}

/**
 * The `./routes` of a mock product: one route per page at its own path,
 * each a table of its rows; the product's own address (`/<slug>`) only
 * redirects to the first page. `components` replaces the page at a path
 * with one of its own.
 */
export function mockRoutes(
  pages: readonly MockPage[],
  components: Readonly<Record<string, () => ReactNode>> = {},
  translations: { en?: object; de?: object } = {},
): ModuleRoutes {
  return defineRoutes(
    (parentRoute) => [
      createRoute({
        getParentRoute: () => parentRoute,
        path: "/",
        beforeLoad: () => {
          throw redirect({ to: `${parentRoute.fullPath}/${pages[0]?.path ?? ""}`, replace: true });
        },
      }),
      ...pages.map((page) =>
        createRoute({
          getParentRoute: () => parentRoute,
          path: page.path,
          component: components[page.path] ?? (() => <MockListPage page={page} />),
        }),
      ),
    ],
    {
      translations: {
        en: { ...translationsOf(pages, "en"), ...translations.en },
        de: { ...translationsOf(pages, "de"), ...translations.de },
      },
    },
  );
}

const text = (en: string, de: string): Text => ({ en, de });
const NAME = { id: "name", header: text("Name", "Name") };
const OWNER = { id: "owner", header: text("Owner", "Besitzer") };
const UPDATED = { id: "updated", header: text("Updated", "Geändert") };
const STATUS = { id: "status", header: text("Status", "Status") };

/** The pages of the sample product `notes`. */
export const notesPages = {
  notebooks: {
    path: "notebooks",
    title: text("Notebooks", "Notizbücher"),
    columns: [NAME, { id: "notes", header: text("Notes", "Notizen") }, OWNER, UPDATED],
    rows: [
      ["Roadmap 2027", "48", "Ada Lovelace", "Today"],
      ["Incident reviews", "112", "Grace Hopper", "Yesterday"],
      ["Onboarding", "23", "Bob Builder", "3 days ago"],
      ["Architecture decisions", "67", "Ada Lovelace", "Last week"],
      ["Customer calls", "205", "Fatima Haddad", "Last week"],
      ["Team rituals", "12", "Linus Berg", "2 weeks ago"],
    ].map(([name, notes, owner, updated]) => ({ name, notes, owner, updated }) as Row),
  },
  shared: {
    path: "shared",
    title: text("Shared with me", "Mit mir geteilt"),
    columns: [NAME, OWNER, { id: "access", header: text("Access", "Zugriff") }, UPDATED],
    rows: [
      ["Sales playbook", "Marta Ruiz", "Can edit", "Today"],
      ["Security handbook", "Grace Hopper", "Can read", "Yesterday"],
      ["Hiring loop", "Linus Berg", "Can edit", "4 days ago"],
      ["Quarterly planning", "Ada Lovelace", "Can read", "Last month"],
    ].map(([name, owner, access, updated]) => ({ name, owner, access, updated }) as Row),
  },
  templates: {
    path: "templates",
    title: text("Templates", "Vorlagen"),
    columns: [NAME, { id: "uses", header: text("Uses", "Verwendet") }, UPDATED],
    rows: [
      ["Meeting notes", "318", "Last month"],
      ["Postmortem", "41", "2 months ago"],
      ["One-on-one", "156", "Last month"],
      ["Design review", "29", "3 months ago"],
    ].map(([name, uses, updated]) => ({ name, uses, updated }) as Row),
  },
} satisfies Record<string, MockPage>;

const health = { Healthy: "success", Degraded: "warning", Down: "danger", Paused: "neutral" } as const;

/** The pages of the mock product `mcp-gateway`. */
export const mcpGatewayPages: readonly MockPage[] = [
  {
    path: "servers",
    title: text("Servers", "Server"),
    subline: "url",
    columns: [
      NAME,
      { id: "url", header: text("URL", "URL") },
      { id: "tools", header: text("Tools", "Werkzeuge") },
      { id: "calls", header: text("Calls today", "Aufrufe heute") },
      STATUS,
    ],
    status: { column: "status", tones: health },
    rows: [
      ["github", "https://mcp.github.example", "38", "12,480", "Healthy"],
      ["jira", "https://mcp.atlassian.example", "21", "4,112", "Healthy"],
      ["postgres-prod", "https://db.kestrel.internal/mcp", "9", "1,906", "Degraded"],
      ["slack", "https://mcp.slack.example", "14", "8,733", "Healthy"],
      ["salesforce", "https://mcp.salesforce.example", "27", "0", "Down"],
      ["filesystem", "stdio://filesystem", "6", "312", "Paused"],
      ["notion", "https://mcp.notion.example", "12", "2,045", "Healthy"],
    ].map(([name, url, tools, calls, status]) => ({ name, url, tools, calls, status }) as Row),
  },
  {
    path: "connections",
    title: text("Connections", "Verbindungen"),
    columns: [
      { id: "client", header: text("Client", "Client") },
      { id: "user", header: text("User", "Benutzer") },
      { id: "servers", header: text("Servers", "Server") },
      { id: "since", header: text("Connected", "Verbunden") },
    ],
    rows: [
      ["Claude Desktop · Ada", "Ada Lovelace", "github, jira, slack", "2 hours ago"],
      ["Cursor · Grace", "Grace Hopper", "github, postgres-prod", "Today"],
      ["Support agent", "svc-support", "jira, salesforce, slack", "Yesterday"],
      ["Claude Code · Linus", "Linus Berg", "github, filesystem", "3 days ago"],
      ["Release bot", "svc-release", "github", "Last week"],
    ].map(([client, user, servers, since]) => ({ client, user, servers, since }) as Row),
  },
  {
    path: "policies",
    title: text("Policies", "Richtlinien"),
    columns: [
      NAME,
      { id: "applies", header: text("Applies to", "Gilt für") },
      { id: "effect", header: text("Effect", "Wirkung") },
      UPDATED,
    ],
    status: { column: "effect", tones: { Allow: "success", Deny: "danger", "Ask first": "warning" } },
    rows: [
      ["Read-only production", "postgres-prod", "Deny", "Today"],
      ["Engineering may use GitHub", "Team Engineering", "Allow", "Last week"],
      ["Confirm Salesforce writes", "salesforce", "Ask first", "2 weeks ago"],
      ["No file access for agents", "Service accounts", "Deny", "Last month"],
    ].map(([name, applies, effect, updated]) => ({ name, applies, effect, updated }) as Row),
  },
  {
    path: "audit-log",
    title: text("Audit log", "Audit-Log"),
    columns: [
      { id: "time", header: text("Time", "Zeit") },
      { id: "actor", header: text("Actor", "Akteur") },
      { id: "tool", header: text("Tool", "Werkzeug") },
      { id: "decision", header: text("Decision", "Entscheidung") },
    ],
    status: { column: "decision", tones: { Allowed: "success", Denied: "danger", Asked: "warning" } },
    rows: [
      ["10:42:18", "Ada Lovelace", "github.create_pull_request", "Allowed"],
      ["10:41:55", "svc-support", "salesforce.update_case", "Asked"],
      ["10:39:02", "Grace Hopper", "postgres-prod.execute", "Denied"],
      ["10:37:47", "svc-release", "github.create_release", "Allowed"],
      ["10:35:11", "Linus Berg", "filesystem.read_file", "Allowed"],
      ["10:30:09", "svc-support", "slack.post_message", "Allowed"],
    ].map(([time, actor, tool, decision]) => ({ time, actor, tool, decision }) as Row),
  },
];

const runState = { Succeeded: "success", Running: "info", Failed: "danger", Scheduled: "neutral" } as const;

/** The pages of the mock product `connector`. */
export const connectorPages: readonly MockPage[] = [
  {
    path: "sources",
    title: text("Sources", "Quellen"),
    subline: "kind",
    columns: [
      NAME,
      { id: "kind", header: text("Kind", "Art") },
      { id: "records", header: text("Records", "Datensätze") },
      STATUS,
    ],
    status: { column: "status", tones: health },
    rows: [
      ["Confluence", "Wiki", "48,210", "Healthy"],
      ["Google Drive", "Files", "312,904", "Healthy"],
      ["Zendesk", "Tickets", "92,377", "Degraded"],
      ["HubSpot", "CRM", "18,045", "Healthy"],
      ["SharePoint", "Files", "0", "Down"],
    ].map(([name, kind, records, status]) => ({ name, kind, records, status }) as Row),
  },
  {
    path: "syncs",
    title: text("Syncs", "Synchronisationen"),
    columns: [
      { id: "source", header: text("Source", "Quelle") },
      { id: "schedule", header: text("Schedule", "Zeitplan") },
      { id: "last", header: text("Last run", "Letzter Lauf") },
      { id: "state", header: text("State", "Zustand") },
    ],
    status: { column: "state", tones: runState },
    rows: [
      ["Confluence", "Every hour", "12 minutes ago", "Succeeded"],
      ["Google Drive", "Every 15 minutes", "Now", "Running"],
      ["Zendesk", "Every hour", "48 minutes ago", "Failed"],
      ["HubSpot", "Daily at 02:00", "Today", "Succeeded"],
      ["SharePoint", "Daily at 03:00", "Never", "Scheduled"],
    ].map(([source, schedule, last, state]) => ({ source, schedule, last, state }) as Row),
  },
];
