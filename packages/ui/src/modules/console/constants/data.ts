/** Fictional data for the console example. */

type ServerStatus = "healthy" | "degraded" | "offline";

export interface McpServer {
  id: string;
  name: string;
  status: ServerStatus;
  tools: number;
  calls: number;
  owner: string;
  lastSeen: string;
  url: string;
}

export const servers: McpServer[] = [
  {
    id: "srv_01JD8Z6K4M2Q",
    name: "github-production",
    status: "healthy",
    tools: 24,
    calls: 8_412,
    owner: "Ada Lovelace",
    lastSeen: "now",
    url: "https://mcp.github.example.com/v1",
  },
  {
    id: "srv_01JD8Z7R0T5W",
    name: "warehouse",
    status: "degraded",
    tools: 6,
    calls: 6_380,
    owner: "Alan Turing",
    lastSeen: "4 min",
    url: "https://warehouse.internal.example.com/mcp",
  },
  {
    id: "srv_01JD8Z8B3N7X",
    name: "teams",
    status: "healthy",
    tools: 11,
    calls: 2_406,
    owner: "Grace Hopper",
    lastSeen: "now",
    url: "https://teams-mcp.example.com",
  },
  {
    id: "srv_01JD8Z9C1P0Y",
    name: "jira",
    status: "offline",
    tools: 18,
    calls: 0,
    owner: "Ken Thompson",
    lastSeen: "5 h",
    url: "https://jira-mcp.example.com/sse",
  },
  {
    id: "srv_01JD8ZA4D6Q1",
    name: "confluence",
    status: "healthy",
    tools: 9,
    calls: 1_204,
    owner: "Barbara Liskov",
    lastSeen: "now",
    url: "https://confluence-mcp.example.com",
  },
  {
    id: "srv_01JD8ZB7E2R3",
    name: "servicenow",
    status: "healthy",
    tools: 14,
    calls: 3_518,
    owner: "Margaret Hamilton",
    lastSeen: "1 min",
    url: "https://servicenow-mcp.example.com/v2",
  },
];

export const statusTone = { healthy: "success", degraded: "warning", offline: "danger" } as const;
export const statusLabel = { healthy: "Healthy", degraded: "Degraded", offline: "Offline" } as const;

export interface Tool {
  name: string;
  description: string;
  access: "read" | "write";
  calls: number;
  p95: number;
}

export const tools: Tool[] = [
  {
    name: "search_code",
    description: "Search code across repositories",
    access: "read",
    calls: 3_912,
    p95: 184,
  },
  { name: "get_file_contents", description: "Read a file at a ref", access: "read", calls: 2_877, p95: 96 },
  {
    name: "list_pull_requests",
    description: "List pull requests with filters",
    access: "read",
    calls: 811,
    p95: 142,
  },
  { name: "create_pull_request", description: "Open a pull request", access: "write", calls: 204, p95: 611 },
  {
    name: "merge_pull_request",
    description: "Merge an approved pull request",
    access: "write",
    calls: 37,
    p95: 1_208,
  },
  {
    name: "create_issue",
    description: "Open an issue in a repository",
    access: "write",
    calls: 571,
    p95: 377,
  },
];

export interface Policy {
  id: string;
  name: string;
  description: string;
  mode: "enforced" | "observe" | "draft";
  scope: string;
  decisions24h: number;
  blocked24h: number;
  editedBy: string;
  editedAt: string;
}

export const policies: Policy[] = [
  {
    id: "pol_01JD9A2B3C4D",
    name: "No write tools outside business hours",
    description: "Blocks tools that change data between 20:00 and 07:00 and on weekends, unless approved.",
    mode: "enforced",
    scope: "All servers",
    decisions24h: 18_402,
    blocked24h: 87,
    editedBy: "Alan Turing",
    editedAt: "Yesterday, 16:42",
  },
  {
    id: "pol_01JD9A5E6F7G",
    name: "Production data needs four-eyes approval",
    description: "Every query against warehouse tables tagged production needs a second approver.",
    mode: "enforced",
    scope: "warehouse",
    decisions24h: 6_380,
    blocked24h: 112,
    editedBy: "Grace Hopper",
    editedAt: "12 Nov 2026",
  },
  {
    id: "pol_01JD9A8H9J0K",
    name: "Agents may only post to their own channels",
    description: "Agents can send messages to channels they were added to, never to direct messages.",
    mode: "observe",
    scope: "teams",
    decisions24h: 2_406,
    blocked24h: 15,
    editedBy: "Ada Lovelace",
    editedAt: "3 days ago",
  },
  {
    id: "pol_01JD9AB1L2M3",
    name: "Contractors are read-only",
    description: "Members of the contractors group can use read tools only.",
    mode: "draft",
    scope: "All servers",
    decisions24h: 0,
    blocked24h: 0,
    editedBy: "Barbara Liskov",
    editedAt: "Today, 09:12",
  },
];

export const policyModeTone = { enforced: "success", observe: "info", draft: "neutral" } as const;
export const policyModeLabel = { enforced: "Enforced", observe: "Observe", draft: "Draft" } as const;

export const cedarPolicy = `// No write tools outside business hours
forbid (
  principal,
  action == Action::"call_tool",
  resource
)
when {
  resource.access == "write" &&
  (context.time.hour < 7 || context.time.hour >= 20 || context.time.weekday in [6, 7])
}
unless {
  context.approval.status == "approved"
};`;

export interface AuditEvent {
  id: string;
  time: string;
  type: string;
  actor: string;
  actorKind: "user" | "agent";
  resource: string;
  decision: "allowed" | "blocked" | "approved" | "info";
}

export const auditEvents: AuditEvent[] = [
  {
    id: "evt_01JDA0F3G4H5",
    time: "14:58:12",
    type: "tool_call.allowed",
    actor: "release-bot",
    actorKind: "agent",
    resource: "github-production/search_code",
    decision: "allowed",
  },
  {
    id: "evt_01JDA0F2B7C8",
    time: "14:57:40",
    type: "approval.granted",
    actor: "Grace Hopper",
    actorKind: "user",
    resource: "warehouse/query",
    decision: "approved",
  },
  {
    id: "evt_01JDA0E9D1E2",
    time: "14:55:03",
    type: "tool_call.blocked",
    actor: "release-bot",
    actorKind: "agent",
    resource: "github-production/create_pull_request",
    decision: "blocked",
  },
  {
    id: "evt_01JDA0E1K8L9",
    time: "14:51:27",
    type: "policy.published",
    actor: "Alan Turing",
    actorKind: "user",
    resource: "pol_01JD9A2B3C4D",
    decision: "info",
  },
  {
    id: "evt_01JDA0D7M0N1",
    time: "14:49:55",
    type: "tool_call.allowed",
    actor: "support-agent",
    actorKind: "agent",
    resource: "servicenow/create_incident",
    decision: "allowed",
  },
  {
    id: "evt_01JDA0D2P3Q4",
    time: "14:44:18",
    type: "tool_call.blocked",
    actor: "analytics-agent",
    actorKind: "agent",
    resource: "warehouse/query",
    decision: "blocked",
  },
  {
    id: "evt_01JDA0C8R5S6",
    time: "14:40:02",
    type: "server.connected",
    actor: "Ada Lovelace",
    actorKind: "user",
    resource: "srv_01JD8ZB7E2R3",
    decision: "info",
  },
  {
    id: "evt_01JDA0C1T7U8",
    time: "14:36:49",
    type: "tool_call.allowed",
    actor: "release-bot",
    actorKind: "agent",
    resource: "github-production/get_file_contents",
    decision: "allowed",
  },
  {
    id: "evt_01JDA0B6V9W0",
    time: "14:31:11",
    type: "member.invited",
    actor: "Ada Lovelace",
    actorKind: "user",
    resource: "usr_01JDA0B6X1Y2",
    decision: "info",
  },
  {
    id: "evt_01JDA0B0Z3A4",
    time: "14:27:36",
    type: "tool_call.allowed",
    actor: "docs-agent",
    actorKind: "agent",
    resource: "confluence/search_pages",
    decision: "allowed",
  },
];

export const decisionTone = {
  allowed: "success",
  blocked: "danger",
  approved: "data",
  info: "neutral",
} as const;

/** Tool calls per hour over the last 24 hours. */
export const hourlyCalls: number[] = [
  412, 380, 301, 244, 198, 176, 233, 498, 1_102, 1_488, 1_612, 1_544, 1_210, 1_376, 1_590, 1_655, 1_498,
  1_203, 842, 611, 520, 488, 451, 437,
];

export const approvals: {
  id: string;
  who: string;
  what: string;
  why: string;
  age: string;
}[] = [
  {
    id: "apr_1",
    who: "Alan Turing",
    what: "Run query on warehouse.finance_q4",
    why: "Quarterly report for the board",
    age: "4 min",
  },
  {
    id: "apr_2",
    who: "release-bot",
    what: "merge_pull_request on github-production",
    why: "Release 2026.11.3",
    age: "12 min",
  },
  {
    id: "apr_3",
    who: "Ken Thompson",
    what: "Access to servicenow for 8 hours",
    why: "On-call incident INC0042117",
    age: "38 min",
  },
];

export const apiKeys: {
  id: string;
  name: string;
  prefix: string;
  created: string;
  lastUsed: string;
}[] = [
  {
    id: "key_01",
    name: "CI pipeline",
    prefix: "fnd_live_7Hq2",
    created: "12 Nov 2026",
    lastUsed: "2 min ago",
  },
  { id: "key_02", name: "SIEM export", prefix: "fnd_live_Lw9X", created: "3 Oct 2026", lastUsed: "1 h ago" },
  {
    id: "key_03",
    name: "Staging smoke tests",
    prefix: "fnd_test_0aRk",
    created: "28 Sep 2026",
    lastUsed: "Never",
  },
];
