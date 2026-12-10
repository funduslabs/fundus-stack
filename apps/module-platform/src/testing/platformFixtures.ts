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

/** The owner of the organization: every `platform.*` permission and both products. */
export const ADMIN: Persona = {
  userId: "usr_ada",
  permissions: [...PLATFORM_PERMISSIONS.map(([id]) => id), "notes.use", "legacy.use"],
};

/** A member: the directory and the sample product, nothing to manage. */
export const MEMBER: Persona = {
  userId: "usr_bob",
  permissions: ["platform.view_directory", "notes.use"],
};

const CREATED = "2026-11-01T09:00:00Z";
const UPDATED = "2026-12-01T10:30:00Z";

export const organization: Schema<"Organizations"> = {
  type: "organizations",
  id: "ten_acme",
  attributes: {
    name: "Acme",
    slug: "acme",
    host: "acme.fundus.example",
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
      email: `${displayName.toLowerCase()}@acme.example`,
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

export const users: Schema<"Users">[] = [
  user("usr_ada", "Ada"),
  user("usr_bob", "Bob", { mfaEnabled: false }),
  user("usr_carol", "Carol", { status: "deactivated", lastSignInAt: null }),
];

export const invitations: Schema<"Invitations">[] = [
  {
    type: "invitations",
    id: "inv_dave",
    attributes: {
      email: "dave@acme.example",
      status: "pending",
      expiresAt: "2026-12-12T09:00:00Z",
      createdAt: "2026-12-05T09:00:00Z",
    },
  },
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
];

/** Direct members of each team. */
export const teamMembers: Record<string, { type: "users" | "service-accounts"; id: string }[]> = {
  tea_eng: [
    { type: "users", id: "usr_ada" },
    { type: "users", id: "usr_bob" },
  ],
  tea_web: [{ type: "users", id: "usr_bob" }],
  tea_ops: [{ type: "service-accounts", id: "sac_ci" }],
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
          path: "/notes",
          icon: "book",
          children: [],
        },
      ],
      commands: [
        {
          id: "create-notebook",
          label: { en: "Create notebook", de: "Notizbuch anlegen" },
          path: "/notes",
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
      navigation: [],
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
      limits: { seats: 10 },
      usage: { seats: 2 },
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
      url: "https://siem.acme.example/fundus",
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
      url: "https://chat.acme.example/hooks/fundus",
      description: "Chat notifications",
      eventTypes: ["license.*"],
      status: "disabled",
      disabledReason: "consecutive_failures",
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
  },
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
];
