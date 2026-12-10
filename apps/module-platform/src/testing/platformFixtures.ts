import type { components } from "@funduslabs/platform-sdk";

/** A resource of the OpenAPI document of `service-platform`, by schema name. */
type Schema<Name extends keyof components["schemas"]> = components["schemas"][Name];

/** Who is signed in, with which effective tenant-wide permissions. */
export interface Persona {
  readonly userId: string;
  readonly permissions: readonly string[];
  /** The user's `locale`; the console speaks it. */
  readonly locale?: "en" | "de";
}

/** The platform's own permissions (`platform.*`), with their catalogue labels. */
const PLATFORM_PERMISSIONS = [
  ["platform.view_directory", "View the directory"],
  ["platform.manage_organization", "Manage the organization"],
  ["platform.manage_users", "Manage users"],
  ["platform.manage_teams", "Manage teams"],
  ["platform.view_access", "View access"],
  ["platform.manage_access", "Manage access"],
  ["platform.manage_service_accounts", "Manage service accounts"],
  ["platform.manage_applications", "Manage applications"],
  ["platform.manage_webhooks", "Manage webhooks"],
  ["platform.manage_licenses", "Manage licenses"],
] as const;

/** The owner of the organization: every `platform.*` permission and every product. */
export const ADMIN: Persona = {
  userId: "usr_ada",
  permissions: [
    ...PLATFORM_PERMISSIONS.map(([id]) => id),
    "notes.use",
    "legacy.use",
    "mcp_gateway.use",
    "connector.use",
  ],
};

/** A member: the directory and the sample product, nothing to manage. */
export const MEMBER: Persona = {
  userId: "usr_bob",
  permissions: ["platform.view_directory", "notes.use"],
};

const CREATED = "2026-11-01T09:00:00Z";
const UPDATED = "2026-12-01T10:30:00Z";

/** A fixed time `days` before 5 December 2026, so stories and screenshots stay the same. */
function daysAgo(days: number, hour = 9): string {
  return new Date(Date.UTC(2026, 11, 5 - days, hour, (days * 7) % 60)).toISOString();
}

export const organization: Schema<"Organizations"> = {
  type: "organizations",
  id: "ten_kestrel",
  attributes: {
    name: "Kestrel Logistics",
    slug: "kestrel",
    host: "kestrel.fundus.example",
    status: "active",
    defaultLocale: "en",
    settings: { security: { mfaRequired: false } },
    createdAt: CREATED,
    updatedAt: CREATED,
  },
};

function user(id: string, displayName: string, attributes: Schema<"UsersAttributes"> = {}): Schema<"Users"> {
  return {
    type: "users",
    id,
    attributes: {
      email: `${displayName.toLowerCase()}@kestrel.example`,
      displayName,
      locale: "en",
      status: "active",
      breakGlass: false,
      externalId: null,
      managedBy: null,
      mfaEnabled: true,
      lastSignInAt: UPDATED,
      createdAt: CREATED,
      updatedAt: CREATED,
      ...attributes,
    },
  };
}

/** The rest of the directory, so lists look like a real organization's. */
const DIRECTORY = [
  "Amara Okafor",
  "Lukas Brandt",
  "Sofia Rossi",
  "Mateo García",
  "Hannah Schmidt",
  "Yuki Tanaka",
  "Noah Fischer",
  "Priya Raman",
  "Elias Wagner",
  "Chloé Martin",
  "Jonas Becker",
  "Fatima Haddad",
  "Liam O'Connor",
  "Mia Hoffmann",
  "Arjun Mehta",
  "Emma Schulz",
  "Oskar Nilsson",
  "Leonie Weber",
  "Tomás Silva",
  "Ingrid Larsen",
  "Felix Wolf",
  "Aisha Bello",
  "Max Richter",
  "Zoe Clarke",
  "Ben Schäfer",
  "Elena Petrova",
  "Paul Zimmermann",
  "Nora Lindqvist",
  "David Cohen",
  "Lea Krüger",
  "Samuel Mensah",
  "Clara Neumann",
  "Hugo Lefèvre",
  "Marta Kowalska",
  "Jakob Hartmann",
  "Grace Wong",
  "Moritz Braun",
  "Isabel Navarro",
  "Finn Schwarz",
  "Anna Novak",
  "Kenji Sato",
  "Laura Vogel",
  "Omar Farouk",
  "Julia Lange",
  "Theo Dubois",
  "Sara Lindberg",
  "Niklas Krause",
  "Ines Moreau",
  "Daniel Kim",
  "Johanna Frank",
  "Luca Bianchi",
  "Maya Patel",
  "Simon Berger",
  "Eva Horváth",
] as const;

/** `amara.okafor`, without accents, for ids and email addresses. */
function handleOf(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/'/gu, "")
    .toLowerCase()
    .replace(/ /gu, ".");
}

const directoryUsers = DIRECTORY.map((name, index) => {
  const handle = handleOf(name);
  const deactivated = index % 11 === 7;
  return user(`usr_${handle.replace(".", "_")}`, name, {
    email: `${handle}@kestrel.example`,
    locale: index % 4 === 1 ? "de" : "en",
    status: deactivated ? "deactivated" : "active",
    mfaEnabled: index % 5 !== 3,
    // Every third user comes from the identity provider (SCIM).
    externalId: index % 3 === 0 ? `entra-${1000 + index}` : null,
    managedBy: index % 3 === 0 ? "con_entra" : null,
    lastSignInAt: index % 9 === 4 ? null : daysAgo((index * 5) % 40, 8 + (index % 9)),
    createdAt: daysAgo(60 + index * 6),
    updatedAt: daysAgo((index * 3) % 30),
  });
});

export const users: Schema<"Users">[] = [
  user("usr_ada", "Ada"),
  user("usr_bob", "Bob", { mfaEnabled: false }),
  user("usr_carol", "Carol", { status: "deactivated", lastSignInAt: null }),
  ...directoryUsers,
];

/** The id of the `n`-th directory user, for memberships and owners. */
function member(n: number): string {
  return directoryUsers[n % directoryUsers.length]!.id;
}

export const invitations: Schema<"Invitations">[] = [
  {
    type: "invitations",
    id: "inv_dave",
    attributes: {
      email: "dave@kestrel.example",
      status: "pending",
      expiresAt: "2026-12-12T09:00:00Z",
      createdAt: "2026-12-05T09:00:00Z",
    },
  },
  ...["sven.olsen", "maria.lopez", "tobias.keller", "keiko.mori", "pieter.dejong", "rachel.adams"].map(
    (handle, index): Schema<"Invitations"> => ({
      type: "invitations",
      id: `inv_${handle.replace(".", "_")}`,
      attributes: {
        email: `${handle}@kestrel.example`,
        status: "pending",
        expiresAt: daysAgo(-7 + index),
        createdAt: daysAgo(index + 1),
      },
    }),
  ),
];

/** Authenticator apps, browser sessions and personal access tokens, by user. */
export const credentials: Record<
  string,
  {
    readonly mfa: Schema<"MfaFactors">[];
    readonly sessions: Schema<"Sessions">[];
    readonly tokens: Schema<"PersonalAccessTokens">[];
  }
> = {
  usr_ada: {
    mfa: [
      {
        type: "mfa-factors",
        id: "mfa_ada",
        attributes: {
          kind: "totp",
          name: "Work phone",
          status: "active",
          lastUsedAt: UPDATED,
          createdAt: CREATED,
        },
      },
    ],
    sessions: [
      {
        type: "sessions",
        id: "ses_ada",
        attributes: {
          method: "email_code",
          mfa: true,
          current: true,
          lastActiveAt: UPDATED,
          userAgent: "Firefox on macOS",
          ipAddress: "192.0.2.0",
          createdAt: UPDATED,
          expiresAt: "2026-12-02T10:30:00Z",
        },
      },
    ],
    tokens: [
      {
        type: "personal-access-tokens",
        id: "pat_ada",
        attributes: { name: "Laptop CLI", expiresAt: null, lastUsedAt: UPDATED, createdAt: CREATED },
      },
    ],
  },
  usr_bob: {
    mfa: [],
    sessions: [
      {
        type: "sessions",
        id: "ses_bob",
        attributes: {
          method: "email_code",
          mfa: false,
          current: false,
          lastActiveAt: UPDATED,
          userAgent: "Chrome on Windows",
          ipAddress: "198.51.100.0",
          createdAt: UPDATED,
          expiresAt: "2026-12-02T10:30:00Z",
        },
      },
    ],
    tokens: [],
  },
};

export const teams: Schema<"Teams">[] = [
  {
    type: "teams",
    id: "tea_eng",
    attributes: { name: "Engineering", description: "Builds the products", managedBy: null },
    relationships: { parent: { data: null } },
  },
  {
    type: "teams",
    id: "tea_web",
    attributes: { name: "Web", description: "", managedBy: null },
    relationships: { parent: { data: { type: "teams", id: "tea_eng" } } },
  },
  {
    type: "teams",
    id: "tea_ops",
    attributes: { name: "Operations", description: "Runs the platform", managedBy: null },
    relationships: { parent: { data: null } },
  },
  ...(
    [
      ["tea_platform", "Platform", "The shared platform and its APIs", "tea_eng"],
      ["tea_data", "Data", "Pipelines, warehouse and analytics", "tea_eng"],
      ["tea_mobile", "Mobile", "", "tea_eng"],
      ["tea_security", "Security", "Security engineering and incident response", null],
      ["tea_soc", "Security operations", "Watches alerts around the clock", "tea_security"],
      ["tea_sales", "Sales", "", null],
      ["tea_sales_dach", "Sales DACH", "Germany, Austria and Switzerland", "tea_sales"],
      ["tea_support", "Customer support", "First and second level support", null],
      ["tea_finance", "Finance", "", null],
      ["tea_people", "People", "Hiring and onboarding", null],
    ] as const
  ).map(([id, name, description, parent]): Schema<"Teams"> => ({
    type: "teams",
    id,
    attributes: { name, description, managedBy: id === "tea_sales" ? "con_entra" : null },
    relationships: { parent: { data: parent === null ? null : { type: "teams", id: parent } } },
  })),
];

/** Direct members of each team. */
export const teamMembers: Record<string, { type: "users" | "service-accounts"; id: string }[]> = {
  tea_eng: [
    { type: "users", id: "usr_ada" },
    { type: "users", id: "usr_bob" },
  ],
  tea_web: [{ type: "users", id: "usr_bob" }],
  tea_ops: [{ type: "service-accounts", id: "sac_ci" }],
  // Each of the further teams gets a slice of the directory.
  ...Object.fromEntries(
    [
      "tea_platform",
      "tea_data",
      "tea_mobile",
      "tea_security",
      "tea_soc",
      "tea_sales",
      "tea_sales_dach",
      "tea_support",
      "tea_finance",
      "tea_people",
    ].map((team, index) => [
      team,
      Array.from({ length: 3 + ((index * 5) % 8) }, (_, n) => ({
        type: "users" as const,
        id: member(index * 5 + n),
      })),
    ]),
  ),
};

function role(
  id: string,
  name: string,
  builtIn: NonNullable<Schema<"RolesAttributes">["builtIn"]> | null,
  permissions: readonly string[],
): Schema<"Roles"> {
  return {
    type: "roles",
    id,
    attributes: { name, description: "", builtIn, createdAt: CREATED, updatedAt: CREATED },
    relationships: {
      permissions: { data: permissions.map((permission) => ({ type: "permissions", id: permission })) },
    },
  };
}

export const roles: Schema<"Roles">[] = [
  role("rol_owner", "Owner", "owner", []),
  role("rol_admin", "Admin", "admin", [
    "platform.view_directory",
    "platform.manage_users",
    "platform.manage_teams",
  ]),
  role("rol_member", "Member", "member", ["platform.view_directory"]),
  role("rol_auditor", "Auditor", null, ["platform.view_directory", "platform.view_access"]),
  role("rol_helpdesk", "Helpdesk", null, ["platform.view_directory", "platform.manage_users"]),
  role("rol_security", "Security officer", null, [
    "platform.view_directory",
    "platform.view_access",
    "platform.manage_access",
    "platform.manage_webhooks",
  ]),
  role("rol_integrations", "Integrations", null, [
    "platform.manage_service_accounts",
    "platform.manage_applications",
    "platform.manage_webhooks",
  ]),
  role("rol_billing", "Billing", null, ["platform.manage_licenses"]),
  role("rol_notes_editor", "Notes editor", null, ["notes.use", "notes.manage_notebooks"]),
];

export const permissions: Schema<"Permissions">[] = [
  ...PLATFORM_PERMISSIONS.map(([id, name]): Schema<"Permissions"> => ({
    type: "permissions",
    id,
    attributes: { name, description: "", namespace: "platform" },
  })),
  {
    type: "permissions",
    id: "notes.use",
    attributes: { name: "Use Notes", description: "Open Notes.", namespace: "notes" },
    relationships: { product: { data: { type: "products", id: "notes" } } },
  },
  {
    type: "permissions",
    id: "notes.manage_notebooks",
    attributes: { name: "Manage notebooks", description: "", namespace: "notes" },
    relationships: { product: { data: { type: "products", id: "notes" } } },
  },
];

/** A role or permission given directly to a user, team or service account. */
export interface Assignment {
  readonly subject: { readonly type: "users" | "teams" | "service-accounts"; readonly id: string };
  readonly kind: "roles" | "permissions";
  readonly id: string;
  readonly includeSubteams?: boolean;
}

export const assignments: Assignment[] = [
  { subject: { type: "users", id: "usr_ada" }, kind: "roles", id: "rol_owner" },
  { subject: { type: "teams", id: "tea_eng" }, kind: "roles", id: "rol_auditor", includeSubteams: true },
  { subject: { type: "teams", id: "tea_eng" }, kind: "permissions", id: "notes.use" },
  { subject: { type: "service-accounts", id: "sac_ci" }, kind: "permissions", id: "notes.manage_notebooks" },
  { subject: { type: "users", id: "usr_bob" }, kind: "roles", id: "rol_admin" },
  {
    subject: { type: "teams", id: "tea_security" },
    kind: "roles",
    id: "rol_security",
    includeSubteams: true,
  },
  { subject: { type: "teams", id: "tea_support" }, kind: "roles", id: "rol_helpdesk" },
  { subject: { type: "teams", id: "tea_finance" }, kind: "roles", id: "rol_billing" },
  { subject: { type: "teams", id: "tea_platform" }, kind: "roles", id: "rol_integrations" },
  {
    subject: { type: "teams", id: "tea_sales" },
    kind: "permissions",
    id: "notes.use",
    includeSubteams: true,
  },
  ...Array.from({ length: 12 }, (_, n): Assignment => ({
    subject: { type: "users", id: member(n * 4) },
    kind: "roles",
    id: n % 3 === 0 ? "rol_notes_editor" : "rol_member",
  })),
];

export const serviceAccounts: Schema<"ServiceAccounts">[] = [
  {
    type: "service-accounts",
    id: "sac_ci",
    attributes: {
      name: "ci",
      description: "Deploys from CI",
      status: "active",
      expiresAt: null,
      createdAt: CREATED,
      updatedAt: CREATED,
    },
    relationships: { owner: { data: { type: "users", id: "usr_ada" } } },
  },
  {
    type: "service-accounts",
    id: "sac_nightly",
    attributes: {
      name: "nightly",
      description: "",
      status: "suspended",
      expiresAt: "2027-06-30T00:00:00Z",
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
    relationships: { owner: { data: { type: "users", id: "usr_bob" } } },
  },
  ...(
    [
      ["sac_backup", "backup", "Nightly export of notebooks"],
      ["sac_siem", "siem-forwarder", "Forwards events to the SIEM"],
      ["sac_terraform", "terraform", "Manages the organization as code"],
      ["sac_reporting", "reporting", "Builds the weekly usage report"],
      ["sac_chatbot", "support-bot", "Answers support questions in chat"],
      ["sac_migration", "migration-2025", "One-off import from the old wiki"],
      ["sac_monitoring", "monitoring", "Checks that every product answers"],
      ["sac_hr_sync", "hr-sync", "Syncs teams from the HR system"],
    ] as const
  ).map(([id, name, description], index): Schema<"ServiceAccounts"> => ({
    type: "service-accounts",
    id,
    attributes: {
      name,
      description,
      status: index === 5 ? "suspended" : "active",
      expiresAt: index === 5 ? daysAgo(-30) : index % 2 === 0 ? null : daysAgo(-180 - index * 20),
      createdAt: daysAgo(120 + index * 15),
      updatedAt: daysAgo(index * 4),
    },
    relationships: { owner: { data: { type: "users", id: member(index * 7) } } },
  })),
];

/** API tokens, by service account. */
export const serviceAccountTokens: Record<string, Schema<"ApiTokens">[]> = {
  sac_ci: [
    {
      type: "api-tokens",
      id: "tok_deploy",
      attributes: {
        name: "deploy",
        expiresAt: "2027-03-01T00:00:00Z",
        lastUsedAt: UPDATED,
        createdAt: CREATED,
      },
    },
  ],
};

/** The sample product the stories load (`sampleProduct.tsx`). */
const NOTES = "notes";
/** A product the platform lists but the host cannot load. */
const LEGACY = "legacy";

export const products: Schema<"Products">[] = [
  {
    type: "products",
    id: NOTES,
    attributes: {
      name: "Notes",
      description: "Notebooks for the whole organization.",
      version: "1.0.0",
      status: "available",
      localizedName: { en: "Notes", de: "Notizen" },
      plans: [
        { id: "basic", name: "Basic", trialDays: 14, limits: { seats: 10 } },
        { id: "business", name: "Business", trialDays: null, limits: { seats: null } },
      ],
      defaultPlan: "basic",
      module: { remoteName: "fundus_notes", entry: "/_modules/notes/1.0.0/mf-manifest.json" },
      navigation: [
        {
          id: "notebooks",
          label: { en: "Notebooks", de: "Notizbücher" },
          path: "/notes/notebooks",
          icon: "book",
          children: [],
        },
        {
          id: "shared",
          label: { en: "Shared with me", de: "Mit mir geteilt" },
          path: "/notes/shared",
          icon: "users",
          children: [],
        },
        {
          id: "templates",
          label: { en: "Templates", de: "Vorlagen" },
          path: "/notes/templates",
          icon: "files",
          children: [],
        },
      ],
      commands: [
        {
          id: "create-notebook",
          label: { en: "Create notebook", de: "Notizbuch anlegen" },
          path: "/notes/notebooks",
          action: "create",
          icon: "book",
          keywords: { en: "add new", de: "neu hinzufügen" },
        },
      ],
      slotFills: [{ slot: "platform.home.widgets", expose: "./RecentNotes", order: 1 }],
    },
  },
  {
    type: "products",
    id: LEGACY,
    attributes: {
      name: "Legacy",
      description: "A product whose version this platform does not support.",
      version: "0.9.0",
      status: "incompatible",
      localizedName: { en: "Legacy", de: "Altsystem" },
      plans: [{ id: "standard", name: "Standard", trialDays: 30, limits: { seats: 5 } }],
      defaultPlan: "standard",
      module: null,
      navigation: [],
      commands: [],
      slotFills: [],
    },
  },
  {
    type: "products",
    id: "mcp-gateway",
    attributes: {
      name: "MCP Gateway",
      description: "Governs the MCP tools of agents.",
      version: "1.4.0",
      status: "available",
      localizedName: { en: "MCP Gateway", de: "MCP-Gateway" },
      plans: [
        { id: "team", name: "Team", trialDays: 14, limits: { seats: 5 } },
        { id: "enterprise", name: "Enterprise", limits: { seats: null, servers: 100 } },
      ],
      defaultPlan: "team",
      module: { remoteName: "fundus_mcp_gateway", entry: "/_modules/mcp-gateway/1.4.0/mf-manifest.json" },
      navigation: [
        {
          id: "servers",
          label: { en: "Servers", de: "Server" },
          path: "/mcp-gateway/servers",
          icon: "server",
          children: [],
        },
        {
          id: "connections",
          label: { en: "Connections", de: "Verbindungen" },
          path: "/mcp-gateway/connections",
          icon: "plug",
          children: [],
        },
        {
          id: "policies",
          label: { en: "Policies", de: "Richtlinien" },
          path: "/mcp-gateway/policies",
          icon: "shield-check",
          children: [],
        },
        {
          id: "audit-log",
          label: { en: "Audit log", de: "Audit-Log" },
          path: "/mcp-gateway/audit-log",
          icon: "scroll-text",
          children: [],
        },
      ],
      commands: [],
      slotFills: [],
    },
  },
  {
    type: "products",
    id: "connector",
    attributes: {
      name: "Connector",
      description: "Brings the organization's data to its agents.",
      version: "0.3.0",
      status: "available",
      localizedName: { en: "Connector", de: "Connector" },
      plans: [{ id: "standard", name: "Standard", trialDays: 30, limits: { seats: 25 } }],
      defaultPlan: "standard",
      module: { remoteName: "fundus_connector", entry: "/_modules/connector/0.3.0/mf-manifest.json" },
      navigation: [
        {
          id: "sources",
          label: { en: "Sources", de: "Quellen" },
          path: "/connector/sources",
          icon: "database",
          children: [],
        },
        {
          id: "syncs",
          label: { en: "Syncs", de: "Synchronisationen" },
          path: "/connector/syncs",
          icon: "history",
          children: [],
        },
      ],
      commands: [],
      slotFills: [],
    },
  },
];

export const licenses: Schema<"Licenses">[] = [
  {
    type: "licenses",
    id: "lic_notes",
    attributes: {
      plan: "basic",
      status: "active",
      source: "self_service",
      trialEndsAt: null,
      endsAt: null,
      limits: { seats: 60 },
      usage: { seats: 48 },
      createdAt: CREATED,
      updatedAt: CREATED,
    },
    relationships: { product: { data: { type: "products", id: NOTES } } },
  },
  {
    type: "licenses",
    id: "lic_legacy",
    attributes: {
      plan: "standard",
      status: "trial",
      source: "self_service",
      trialEndsAt: "2027-01-15T00:00:00Z",
      endsAt: null,
      limits: { seats: 5 },
      usage: { seats: 1 },
      createdAt: CREATED,
      updatedAt: CREATED,
    },
    relationships: { product: { data: { type: "products", id: LEGACY } } },
  },
  {
    type: "licenses",
    id: "lic_mcp_gateway",
    attributes: {
      plan: "enterprise",
      status: "active",
      source: "self_service",
      trialEndsAt: null,
      endsAt: null,
      limits: { seats: null, servers: 100 },
      usage: { seats: 31 },
      createdAt: CREATED,
      updatedAt: CREATED,
    },
    relationships: { product: { data: { type: "products", id: "mcp-gateway" } } },
  },
  {
    type: "licenses",
    id: "lic_connector",
    attributes: {
      plan: "standard",
      status: "trial",
      source: "self_service",
      trialEndsAt: "2027-01-09T00:00:00Z",
      endsAt: null,
      limits: { seats: 25 },
      usage: { seats: 12 },
      createdAt: CREATED,
      updatedAt: CREATED,
    },
    relationships: { product: { data: { type: "products", id: "connector" } } },
  },
];

export const applications: Schema<"Applications">[] = [
  {
    type: "applications",
    id: "app_claude",
    attributes: {
      clientName: "Claude Desktop",
      clientUri: "https://claude.example.com",
      logoUri: null,
      redirectUris: ["http://127.0.0.1:33418/callback", "https://claude.example.com/oauth/callback"],
      softwareId: null,
      status: "active",
      registeredAt: CREATED,
      lastUsedAt: UPDATED,
    },
  },
  {
    type: "applications",
    id: "app_scraper",
    attributes: {
      clientName: "Unknown scraper",
      clientUri: null,
      logoUri: null,
      redirectUris: ["https://scraper.example.net/cb"],
      softwareId: null,
      status: "blocked",
      registeredAt: CREATED,
      lastUsedAt: null,
    },
  },
  ...(
    [
      ["app_cursor", "Cursor", "https://cursor.example.com"],
      ["app_vscode", "VS Code", "https://code.example.com"],
      ["app_zed", "Zed", "https://zed.example.dev"],
      ["app_raycast", "Raycast", "https://raycast.example.com"],
      ["app_n8n", "n8n workflows", "https://n8n.kestrel.example"],
      ["app_obsidian", "Obsidian sync", null],
      ["app_cli", "Fundus CLI", null],
      ["app_test", "Test client", null],
    ] as const
  ).map(([id, clientName, clientUri], index): Schema<"Applications"> => ({
    type: "applications",
    id,
    attributes: {
      clientName,
      clientUri,
      logoUri: null,
      redirectUris: [
        clientUri === null ? `http://127.0.0.1:${40000 + index}/callback` : `${clientUri}/oauth/callback`,
      ],
      softwareId: null,
      status: index === 7 ? "blocked" : "active",
      registeredAt: daysAgo(20 + index * 9),
      lastUsedAt: index === 7 ? null : daysAgo(index, 10 + index),
    },
  })),
];

/** The applications each user allowed to act as them. */
export const authorizedApplications: Record<string, Schema<"AuthorizedApplications">[]> = {
  usr_ada: [
    {
      type: "authorized-applications",
      id: "app_claude",
      attributes: {
        name: "Claude Desktop",
        clientUri: "https://claude.example.com",
        logoUri: null,
        applicationStatus: "active",
        signIn: { claims: ["openid", "email"], authorizedAt: CREATED, lastUsedAt: UPDATED },
        access: [{ product: NOTES, authorizedAt: CREATED, lastUsedAt: UPDATED }],
        authorizedAt: CREATED,
        lastUsedAt: UPDATED,
      },
    },
  ],
};

/** A pending authorization of an OAuth client, as the consent screen reads it. */
export const authorization: Schema<"Authorizations"> = {
  type: "authorizations",
  id: "azn_claude",
  attributes: {
    status: "pending",
    clientName: "Claude Desktop",
    clientUri: "https://claude.example.com",
    logoUri: null,
    redirectUri: "http://127.0.0.1:33418/callback",
    product: NOTES,
    productName: "Notes",
    claims: ["openid", "email"],
    expiresAt: "2026-12-05T10:10:00Z",
  },
};

export const webhookSubscriptions: Schema<"WebhookSubscriptions">[] = [
  {
    type: "webhook-subscriptions",
    id: "whs_siem",
    attributes: {
      url: "https://siem.kestrel.example/fundus",
      description: "SIEM",
      eventTypes: ["notes.*", "user.*"],
      status: "active",
      disabledReason: null,
      createdAt: CREATED,
      updatedAt: CREATED,
    },
  },
  {
    type: "webhook-subscriptions",
    id: "whs_chat",
    attributes: {
      url: "https://chat.kestrel.example/hooks/fundus",
      description: "Chat notifications",
      eventTypes: ["license.*"],
      status: "disabled",
      disabledReason: "consecutive_failures",
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
  },
  ...(
    [
      ["whs_datalake", "https://ingest.datalake.kestrel.example/events", "Data lake", ["*"]],
      ["whs_hr", "https://hr.kestrel.example/api/fundus", "HR system", ["user.*", "team.*"]],
      ["whs_billing", "https://billing.kestrel.example/webhooks", "Billing", ["license.*"]],
      ["whs_audit", "https://audit.kestrel.example/collect", "Audit archive", ["*"]],
    ] as const
  ).map(([id, url, description, eventTypes], index): Schema<"WebhookSubscriptions"> => ({
    type: "webhook-subscriptions",
    id,
    attributes: {
      url,
      description,
      eventTypes: [...eventTypes],
      status: index === 2 ? "disabled" : "active",
      disabledReason: index === 2 ? "manual" : null,
      createdAt: daysAgo(40 + index * 10),
      updatedAt: daysAgo(index * 3),
    },
  })),
];

export const webhookDeliveries: Schema<"WebhookDeliveries">[] = [
  {
    type: "webhook-deliveries",
    id: "whd_1",
    attributes: {
      eventId: "evt_1",
      eventType: "notes.notebook_created",
      status: "succeeded",
      attempts: 1,
      responseStatus: 204,
      lastAttemptAt: "2026-12-01T10:00:01Z",
      nextAttemptAt: null,
      createdAt: "2026-12-01T10:00:00Z",
    },
    relationships: {
      subscription: { data: { type: "webhook-subscriptions", id: "whs_siem" } },
      redeliveryOf: { data: null },
    },
  },
  {
    type: "webhook-deliveries",
    id: "whd_2",
    attributes: {
      eventId: "evt_2",
      eventType: "user.deactivated",
      status: "failed",
      attempts: 3,
      responseStatus: 502,
      lastAttemptAt: "2026-12-01T11:05:00Z",
      nextAttemptAt: "2026-12-01T11:35:00Z",
      createdAt: "2026-12-01T11:00:00Z",
    },
    relationships: {
      subscription: { data: { type: "webhook-subscriptions", id: "whs_siem" } },
      redeliveryOf: { data: null },
    },
  },
  ...Array.from({ length: 40 }, (_, n): Schema<"WebhookDeliveries"> => {
    const eventTypes = [
      "notes.notebook_created",
      "user.created",
      "user.updated",
      "team.member_added",
      "notes.page_edited",
    ];
    const status = n % 13 === 5 ? "failed" : n % 17 === 9 ? "dead" : n === 0 ? "pending" : "succeeded";
    const at = daysAgo(Math.floor(n / 4), 8 + (n % 10));
    return {
      type: "webhook-deliveries",
      id: `whd_${n + 3}`,
      attributes: {
        eventId: `evt_${n + 3}`,
        eventType: eventTypes[n % eventTypes.length]!,
        status,
        attempts:
          status === "succeeded"
            ? 1 + (n % 7 === 3 ? 1 : 0)
            : status === "pending"
              ? 0
              : status === "dead"
                ? 8
                : 3,
        responseStatus:
          status === "succeeded"
            ? n % 2 === 0
              ? 200
              : 204
            : status === "pending"
              ? null
              : n % 2 === 0
                ? 500
                : 503,
        lastAttemptAt: status === "pending" ? null : at,
        nextAttemptAt: status === "failed" || status === "pending" ? daysAgo(-1) : null,
        createdAt: at,
      },
      relationships: {
        subscription: {
          data: { type: "webhook-subscriptions", id: n % 3 === 0 ? "whs_datalake" : "whs_siem" },
        },
        redeliveryOf: { data: null },
      },
    };
  }),
];
