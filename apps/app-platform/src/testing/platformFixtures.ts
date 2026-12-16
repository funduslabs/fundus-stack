import type { components } from "@fundusstack/platform-sdk";
import { testId } from "./testId.ts";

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
] as const;

/** The owner of the organization: every `platform.*` permission and every product. */
export const ADMIN: Persona = {
  userId: "01900000-0000-7616-8461-000000000000",
  permissions: [
    ...PLATFORM_PERMISSIONS.map(([id]) => id),
    "notes.use",
    "legacy.use",
    "mcp-gateway.use",
    "connector.use",
  ],
};

/** A member: the directory and the sample product, nothing to manage. */
export const MEMBER: Persona = {
  userId: "01900000-0000-7626-8f62-000000000000",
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
  id: "01900000-0001-76b6-8573-7472656c0000",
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
  return user(testId(0, index), name, {
    email: `${handle}@kestrel.example`,
    locale: index % 4 === 1 ? "de" : "en",
    status: deactivated ? "deactivated" : "active",
    mfaEnabled: index % 5 !== 3,
    // Every third user comes from the identity provider (SCIM).
    externalId: index % 3 === 0 ? `entra-${1000 + index}` : null,
    managedBy: index % 3 === 0 ? "01900000-0015-7656-8e74-726100000000" : null,
    lastSignInAt: index % 9 === 4 ? null : daysAgo((index * 5) % 40, 8 + (index % 9)),
    createdAt: daysAgo(60 + index * 6),
    updatedAt: daysAgo((index * 3) % 30),
  });
});

export const users: Schema<"Users">[] = [
  user("01900000-0000-7616-8461-000000000000", "Ada"),
  user("01900000-0000-7626-8f62-000000000000", "Bob", { mfaEnabled: false }),
  user("01900000-0000-7636-8172-6f6c00000000", "Carol", { status: "deactivated", lastSignInAt: null }),
  ...directoryUsers,
];

/** The id of the `n`-th directory user, for memberships and owners. */
function member(n: number): string {
  return directoryUsers[n % directoryUsers.length]!.id;
}

export const invitations: Schema<"Invitations">[] = [
  {
    type: "invitations",
    id: "01900000-0010-7646-8176-650000000000",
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
      id: testId(0x10, index),
      attributes: {
        email: `${handle}@kestrel.example`,
        status: "pending",
        expiresAt: daysAgo(-7 + index),
        createdAt: daysAgo(index + 1),
      },
    }),
  ),
];

/** Authenticator apps and browser sessions, by user. */
export const credentials: Record<
  string,
  {
    readonly mfa: Schema<"MfaFactors">[];
    readonly sessions: Schema<"Sessions">[];
  }
> = {
  "01900000-0000-7616-8461-000000000000": {
    mfa: [
      {
        type: "mfa-factors",
        id: "01900000-0012-7616-8461-000000000000",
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
        id: "01900000-0007-7616-8461-000000000000",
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
  },
  "01900000-0000-7626-8f62-000000000000": {
    mfa: [],
    sessions: [
      {
        type: "sessions",
        id: "01900000-0007-7626-8f62-000000000000",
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
  },
};

export const teams: Schema<"Teams">[] = [
  {
    type: "teams",
    id: "01900000-0003-7656-8e67-000000000000",
    attributes: { name: "Engineering", description: "Builds the products", managedBy: null },
    relationships: { parent: { data: null } },
  },
  {
    type: "teams",
    id: "01900000-0003-7776-8562-000000000000",
    attributes: { name: "Web", description: "", managedBy: null },
    relationships: { parent: { data: { type: "teams", id: "01900000-0003-7656-8e67-000000000000" } } },
  },
  {
    type: "teams",
    id: "01900000-0003-76f7-8073-000000000000",
    attributes: { name: "Operations", description: "Runs the platform", managedBy: null },
    relationships: { parent: { data: null } },
  },
  ...(
    [
      [
        "01900000-0003-7706-8c61-74666f726d00",
        "Platform",
        "The shared platform and its APIs",
        "01900000-0003-7656-8e67-000000000000",
      ],
      [
        "01900000-0003-7646-8174-610000000000",
        "Data",
        "Pipelines, warehouse and analytics",
        "01900000-0003-7656-8e67-000000000000",
      ],
      ["01900000-0003-76d6-8f62-696c65000000", "Mobile", "", "01900000-0003-7656-8e67-000000000000"],
      [
        "01900000-0003-7736-8563-757269747900",
        "Security",
        "Security engineering and incident response",
        null,
      ],
      [
        "01900000-0003-7736-8f63-000000000000",
        "Security operations",
        "Watches alerts around the clock",
        "01900000-0003-7736-8563-757269747900",
      ],
      ["01900000-0003-7736-816c-657300000000", "Sales", "", null],
      [
        "01900000-0003-7736-816c-65738790847e",
        "Sales DACH",
        "Germany, Austria and Switzerland",
        "01900000-0003-7736-816c-657300000000",
      ],
      ["01900000-0003-7737-8570-706f72740000", "Customer support", "First and second level support", null],
      ["01900000-0003-7666-896e-616e63650000", "Finance", "", null],
      ["01900000-0003-7706-856f-706c65000000", "People", "Hiring and onboarding", null],
    ] as const
  ).map(([id, name, description, parent]): Schema<"Teams"> => ({
    type: "teams",
    id,
    attributes: {
      name,
      description,
      managedBy:
        id === "01900000-0003-7736-816c-657300000000" ? "01900000-0015-7656-8e74-726100000000" : null,
    },
    relationships: { parent: { data: parent === null ? null : { type: "teams", id: parent } } },
  })),
];

/** Direct members of each team. */
export const teamMembers: Record<string, { type: "users" | "service-accounts"; id: string }[]> = {
  "01900000-0003-7656-8e67-000000000000": [
    { type: "users", id: "01900000-0000-7616-8461-000000000000" },
    { type: "users", id: "01900000-0000-7626-8f62-000000000000" },
  ],
  "01900000-0003-7776-8562-000000000000": [{ type: "users", id: "01900000-0000-7626-8f62-000000000000" }],
  "01900000-0003-76f7-8073-000000000000": [
    { type: "service-accounts", id: "01900000-0004-7636-8900-000000000000" },
  ],
  // Each of the further teams gets a slice of the directory.
  ...Object.fromEntries(
    [
      "01900000-0003-7706-8c61-74666f726d00",
      "01900000-0003-7646-8174-610000000000",
      "01900000-0003-76d6-8f62-696c65000000",
      "01900000-0003-7736-8563-757269747900",
      "01900000-0003-7736-8f63-000000000000",
      "01900000-0003-7736-816c-657300000000",
      "01900000-0003-7736-816c-65738790847e",
      "01900000-0003-7737-8570-706f72740000",
      "01900000-0003-7666-896e-616e63650000",
      "01900000-0003-7706-856f-706c65000000",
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
  role("01900000-0002-76f7-876e-657200000000", "Owner", "owner", []),
  role("01900000-0002-7616-846d-696e00000000", "Admin", "admin", [
    "platform.view_directory",
    "platform.manage_users",
    "platform.manage_teams",
  ]),
  role("01900000-0002-76d6-856d-626572000000", "Member", "member", ["platform.view_directory"]),
  role("01900000-0002-7617-8564-69746f720000", "Auditor", null, [
    "platform.view_directory",
    "platform.view_access",
  ]),
  role("01900000-0002-7686-856c-706465736b00", "Helpdesk", null, [
    "platform.view_directory",
    "platform.manage_users",
  ]),
  role("01900000-0002-7736-8563-757269747900", "Security officer", null, [
    "platform.view_directory",
    "platform.view_access",
    "platform.manage_access",
    "platform.manage_webhooks",
  ]),
  role("01900000-0002-7696-8e74-6567a2e1a877", "Integrations", null, [
    "platform.manage_service_accounts",
    "platform.manage_applications",
    "platform.manage_webhooks",
  ]),
  role("01900000-0002-76e6-8f74-6573ceaca33f", "Notes editor", null, ["notes.use", "notes.manage_notebooks"]),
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
  {
    subject: { type: "users", id: "01900000-0000-7616-8461-000000000000" },
    kind: "roles",
    id: "01900000-0002-76f7-876e-657200000000",
  },
  {
    subject: { type: "teams", id: "01900000-0003-7656-8e67-000000000000" },
    kind: "roles",
    id: "01900000-0002-7617-8564-69746f720000",
    includeSubteams: true,
  },
  {
    subject: { type: "teams", id: "01900000-0003-7656-8e67-000000000000" },
    kind: "permissions",
    id: "notes.use",
  },
  {
    subject: { type: "service-accounts", id: "01900000-0004-7636-8900-000000000000" },
    kind: "permissions",
    id: "notes.manage_notebooks",
  },
  {
    subject: { type: "users", id: "01900000-0000-7626-8f62-000000000000" },
    kind: "roles",
    id: "01900000-0002-7616-846d-696e00000000",
  },
  {
    subject: { type: "teams", id: "01900000-0003-7736-8563-757269747900" },
    kind: "roles",
    id: "01900000-0002-7736-8563-757269747900",
    includeSubteams: true,
  },
  {
    subject: { type: "teams", id: "01900000-0003-7737-8570-706f72740000" },
    kind: "roles",
    id: "01900000-0002-7686-856c-706465736b00",
  },
  {
    subject: { type: "teams", id: "01900000-0003-7706-8c61-74666f726d00" },
    kind: "roles",
    id: "01900000-0002-7696-8e74-6567a2e1a877",
  },
  {
    subject: { type: "teams", id: "01900000-0003-7736-816c-657300000000" },
    kind: "permissions",
    id: "notes.use",
    includeSubteams: true,
  },
  ...Array.from({ length: 12 }, (_, n): Assignment => ({
    subject: { type: "users", id: member(n * 4) },
    kind: "roles",
    id: n % 3 === 0 ? "01900000-0002-76e6-8f74-6573ceaca33f" : "01900000-0002-76d6-856d-626572000000",
  })),
];

export const serviceAccounts: Schema<"ServiceAccounts">[] = [
  {
    type: "service-accounts",
    id: "01900000-0004-7636-8900-000000000000",
    attributes: {
      name: "ci",
      description: "Deploys from CI",
      status: "active",
      expiresAt: null,
      createdAt: CREATED,
      updatedAt: CREATED,
    },
    relationships: { owner: { data: { type: "users", id: "01900000-0000-7616-8461-000000000000" } } },
  },
  {
    type: "service-accounts",
    id: "01900000-0004-76e6-8967-68746c790000",
    attributes: {
      name: "nightly",
      description: "",
      status: "suspended",
      expiresAt: "2027-06-30T00:00:00Z",
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
    relationships: { owner: { data: { type: "users", id: "01900000-0000-7626-8f62-000000000000" } } },
  },
  ...(
    [
      ["01900000-0004-7626-8163-6b7570000000", "backup", "Nightly export of notebooks"],
      ["01900000-0004-7736-8965-6d0000000000", "siem-forwarder", "Forwards events to the SIEM"],
      ["01900000-0004-7746-8572-7261666f726d", "terraform", "Manages the organization as code"],
      ["01900000-0004-7726-8570-6f7274696e67", "reporting", "Builds the weekly usage report"],
      ["01900000-0004-7636-8861-74626f740000", "support-bot", "Answers support questions in chat"],
      ["01900000-0004-76d6-8967-726174696f6e", "migration-2025", "One-off import from the old wiki"],
      ["01900000-0004-76d6-8f6e-6974c1ab9924", "monitoring", "Checks that every product answers"],
      ["01900000-0004-7687-825f-73796e630000", "hr-sync", "Syncs teams from the HR system"],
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

/** Client secrets, by service account. */
export const serviceAccountCredentials: Record<string, Schema<"ServiceAccountCredentials">[]> = {
  "01900000-0004-7636-8900-000000000000": [
    {
      type: "service-account-credentials",
      id: "01900000-001d-7646-8570-6c6f79000000",
      attributes: {
        kind: "secret",
        name: "deploy",
        publicKey: null,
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
      enabled: true,
      localizedName: { en: "Notes", de: "Notizen" },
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
      enabled: true,
      localizedName: { en: "Legacy", de: "Altsystem" },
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
      enabled: true,
      localizedName: { en: "MCP Gateway", de: "MCP-Gateway" },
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
      enabled: true,
      localizedName: { en: "Connector", de: "Connector" },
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
  {
    type: "products",
    id: "reports",
    attributes: {
      name: "Reports",
      description: "Reports on how the organization's agents work.",
      version: "0.2.0",
      status: "available",
      // The one product the organization has not enabled: only the overview of the products shows it.
      enabled: false,
      localizedName: { en: "Reports", de: "Berichte" },
      module: null,
      navigation: [],
      commands: [],
      slotFills: [],
    },
  },
];

/** A module of the tenant's list, at its position. */
export function moduleOf(slug: string, name: string, position: number): Schema<"Modules"> {
  return {
    type: "modules",
    id: slug,
    attributes: {
      name,
      description: "",
      source: slug.startsWith("x-") ? "tenant" : "installation",
      position,
    },
  };
}

/**
 * The modules of the tenant (`GET /organization/modules`), served by
 * `sampleModules.tsx`: the sample module `notes`, the mock products
 * `mcp-gateway` and `connector`, and `legacy`, which fails to load.
 */
export const modules: Schema<"Modules">[] = [
  moduleOf(NOTES, "Notes", 0),
  moduleOf("mcp-gateway", "MCP Gateway", 1),
  moduleOf("connector", "Connector", 2),
  moduleOf(LEGACY, "Legacy", 3),
];

export const applications: Schema<"Applications">[] = [
  {
    type: "applications",
    id: "01900000-0011-7636-8c61-756465000000",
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
    id: "01900000-0011-7736-8372-617065720000",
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
      ["01900000-0011-7637-8572-736f72000000", "Cursor", "https://cursor.example.com"],
      ["01900000-0011-7767-8363-6f6465000000", "VS Code", "https://code.example.com"],
      ["01900000-0011-77a6-8564-000000000000", "Zed", "https://zed.example.dev"],
      ["01900000-0011-7726-8179-636173740000", "Raycast", "https://raycast.example.com"],
      ["01900000-0011-76e3-886e-000000000000", "n8n workflows", "https://n8n.kestrel.example"],
      ["01900000-0011-76f6-8273-696469616e00", "Obsidian sync", null],
      ["01900000-0011-7636-8c69-000000000000", "Fundus CLI", null],
      ["01900000-0011-7746-8573-740000000000", "Test client", null],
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
  "01900000-0000-7616-8461-000000000000": [
    {
      type: "authorized-applications",
      id: "01900000-0011-7636-8c61-756465000000",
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
  id: "01900000-0016-7636-8c61-756465000000",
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
    id: "01900000-000f-7736-8965-6d0000000000",
    attributes: {
      url: "https://siem.kestrel.example/fundus",
      description: "SIEM",
      eventTypes: ["notes.*", "platform.user.*"],
      status: "active",
      disabledReason: null,
      createdAt: CREATED,
      updatedAt: CREATED,
    },
  },
  {
    type: "webhook-subscriptions",
    id: "01900000-000f-7636-8861-740000000000",
    attributes: {
      url: "https://chat.kestrel.example/hooks/fundus",
      description: "Chat notifications",
      eventTypes: ["platform.product.*"],
      status: "disabled",
      disabledReason: "consecutive_failures",
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
  },
  ...(
    [
      [
        "01900000-000f-7646-8174-616c616b6500",
        "https://ingest.datalake.kestrel.example/events",
        "Data lake",
        ["*"],
      ],
      [
        "01900000-000f-7687-8200-000000000000",
        "https://hr.kestrel.example/api/fundus",
        "HR system",
        ["platform.user.*", "platform.team.*"],
      ],
      [
        "01900000-000f-7626-896c-6c696e670000",
        "https://billing.kestrel.example/webhooks",
        "Billing",
        ["platform.product.*"],
      ],
      [
        "01900000-000f-7617-8564-697400000000",
        "https://audit.kestrel.example/collect",
        "Audit archive",
        ["*"],
      ],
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
    id: "01900000-000e-7310-8000-000000000000",
    attributes: {
      eventId: "01900000-000c-7310-8000-000000000000",
      eventType: "notes.notebook.created",
      status: "succeeded",
      attempts: 1,
      responseStatus: 204,
      lastAttemptAt: "2026-12-01T10:00:01Z",
      nextAttemptAt: null,
      createdAt: "2026-12-01T10:00:00Z",
    },
    relationships: {
      subscription: { data: { type: "webhook-subscriptions", id: "01900000-000f-7736-8965-6d0000000000" } },
      redeliveryOf: { data: null },
    },
  },
  {
    type: "webhook-deliveries",
    id: "01900000-000e-7320-8000-000000000000",
    attributes: {
      eventId: "01900000-000c-7320-8000-000000000000",
      eventType: "platform.user.deactivated",
      status: "failed",
      attempts: 3,
      responseStatus: 502,
      lastAttemptAt: "2026-12-01T11:05:00Z",
      nextAttemptAt: "2026-12-01T11:35:00Z",
      createdAt: "2026-12-01T11:00:00Z",
    },
    relationships: {
      subscription: { data: { type: "webhook-subscriptions", id: "01900000-000f-7736-8965-6d0000000000" } },
      redeliveryOf: { data: null },
    },
  },
  ...Array.from({ length: 40 }, (_, n): Schema<"WebhookDeliveries"> => {
    const eventTypes = [
      "notes.notebook.created",
      "platform.user.created",
      "platform.user.updated",
      "platform.team.member_added",
      "notes.page_edited",
    ];
    const status = n % 13 === 5 ? "failed" : n % 17 === 9 ? "dead" : n === 0 ? "pending" : "succeeded";
    const at = daysAgo(Math.floor(n / 4), 8 + (n % 10));
    return {
      type: "webhook-deliveries",
      id: testId(0x0e, n + 3),
      attributes: {
        eventId: testId(0x0c, n + 3),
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
          data: {
            type: "webhook-subscriptions",
            id: n % 3 === 0 ? "01900000-000f-7646-8174-616c616b6500" : "01900000-000f-7736-8965-6d0000000000",
          },
        },
        redeliveryOf: { data: null },
      },
    };
  }),
];
