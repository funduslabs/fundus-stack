import type { IDemoModeState } from "@fundusstack/module-sdk/fakes";
import { PLATFORM_FEATURES } from "../../src/constants/PLATFORM_FEATURES.ts";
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
  /** The theme saved on the user's account; the console starts with it. */
  readonly theme?: "system" | "light" | "dark";
}

/** The platform's own permissions (`platform.*`), with the labels and descriptions of the catalogue. */
const PLATFORM_PERMISSIONS = [
  [
    "platform.view_directory",
    "View the directory",
    "See the organization, its users and teams, its products and the permission catalogue.",
  ],
  [
    "platform.manage_organization",
    "Manage the organization",
    "Change the organization's name, locale and settings.",
  ],
  [
    "platform.manage_users",
    "Manage users",
    "Invite, change, deactivate users and reset their authenticator apps.",
  ],
  ["platform.manage_teams", "Manage teams", "Create, change and delete teams and their members."],
  [
    "platform.view_access",
    "View access",
    "See roles, permission assignments and the relationships of the organization.",
  ],
  [
    "platform.manage_access",
    "Manage access",
    "Create and change roles and give roles and permissions one holds.",
  ],
  [
    "platform.manage_service_accounts",
    "Manage service accounts",
    "Create, change and delete service accounts and their tokens.",
  ],
  [
    "platform.manage_applications",
    "Manage applications",
    "Block and unblock the OAuth applications of the organization.",
  ],
  [
    "platform.manage_webhooks",
    "Manage webhooks",
    "Manage the organization's webhook subscriptions and deliveries.",
  ],
  [
    "platform.manage_identity_providers",
    "Manage identity providers",
    "Add, change and remove the identity providers users sign in with (single sign-on).",
  ],
  [
    "platform.manage_modules",
    "Manage modules",
    "Register, change and remove modules, which run code in the platform's user interface.",
  ],
  ["platform.manage_services", "Manage services", "Register and manage backend services."],
  [
    "platform.manage_secrets",
    "Manage secrets",
    "Manage every folder of the secret store, its secrets and rights. Seeing values needs the right to reveal them.",
  ],
] as const;

/** The owner of the organization: every `platform.*` permission and every product. */
export const ADMIN: Persona = {
  userId: "01900000-0000-7616-8461-000000000000",
  permissions: [
    ...PLATFORM_PERMISSIONS.map(([id]) => id),
    "notes.use",
    "legacy.use",
    "gateway.use",
    "connector.use",
  ],
};

/** The owner, who may also run modules from their own machine. */
export const DEVELOPER: Persona = {
  ...ADMIN,
  permissions: [...ADMIN.permissions, "platform.develop_modules"],
};

/** A local module of the signed-in user (`GET /auth/local-modules`). */
export function localModuleOf(
  n: number,
  slug: string,
  url: string,
  isEnabled = true,
): Schema<"LocalModules"> {
  return {
    type: "local-modules",
    id: testId(0x15, n),
    attributes: { slug, url, isEnabled, createdAt: CREATED, updatedAt: UPDATED },
  };
}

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
    host: "kestrel.funduscloud.com",
    baseDomain: "funduscloud.com",
    status: "active",
    defaultLocale: "en",
    settings: {
      security: { isMfaRequired: false, isSsoEnforced: false, isJustInTimeProvisioningEnabled: false },
    },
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
      isBreakGlass: false,
      externalId: null,
      managedBy: null,
      isMfaEnabled: true,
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
    isMfaEnabled: index % 5 !== 3,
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
  user("01900000-0000-7626-8f62-000000000000", "Bob", { isMfaEnabled: false }),
  user("01900000-0000-7636-8172-6f6c00000000", "Carol", { status: "deactivated", lastSignInAt: null }),
  ...directoryUsers,
];

/** The id of the `n`-th directory user, for memberships and owners. */
function member(n: number): string {
  return directoryUsers[n % directoryUsers.length]?.id ?? "";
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
    relationships: {
      teams: { data: [{ type: "teams", id: "01900000-0003-7776-8562-000000000000" }] },
      roles: {
        data: [
          { type: "roles", id: "01900000-0002-7617-8564-69746f720000" },
          { type: "roles", id: "01900000-0002-76e6-8f74-6573ceaca33f" },
        ],
      },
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
      // Every second one joins a team, every third one gets a role.
      relationships: {
        teams: {
          data: index % 2 === 0 ? [{ type: "teams", id: "01900000-0003-7656-8e67-000000000000" }] : [],
        },
        roles: {
          data: index % 3 === 0 ? [{ type: "roles", id: "01900000-0002-7686-856c-706465736b00" }] : [],
        },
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
          hasMfa: true,
          isCurrent: true,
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
          hasMfa: false,
          isCurrent: false,
          lastActiveAt: UPDATED,
          userAgent: "Chrome on Windows",
          ipAddress: "198.51.100.0",
          createdAt: UPDATED,
          expiresAt: "2026-12-02T10:30:00Z",
        },
      },
    ],
  },
  // Amara Okafor, the first of the directory: an authenticator app an admin can reset.
  [testId(0, 0)]: {
    mfa: [
      {
        type: "mfa-factors",
        id: testId(0x12, 0),
        attributes: {
          kind: "totp",
          name: "Pixel 8",
          status: "active",
          lastUsedAt: UPDATED,
          createdAt: CREATED,
        },
      },
    ],
    sessions: [],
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
      [
        "01900000-0003-76d6-8f62-696c65000000",
        "Mobile",
        "The apps for iOS and Android",
        "01900000-0003-7656-8e67-000000000000",
      ],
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
      ["01900000-0003-7736-816c-657300000000", "Sales", "New customers and renewals", null],
      [
        "01900000-0003-7736-816c-65738790847e",
        "Sales DACH",
        "Germany, Austria and Switzerland",
        "01900000-0003-7736-816c-657300000000",
      ],
      ["01900000-0003-7737-8570-706f72740000", "Customer support", "First and second level support", null],
      ["01900000-0003-7666-896e-616e63650000", "Finance", "Accounting, controlling and purchasing", null],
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

/** What each role is for; `Contractor` has no description, as a role may. */
const ROLE_DESCRIPTIONS: Readonly<Record<string, string>> = {
  Owner: "Holds every permission.",
  Admin: "Administers the organization.",
  Member: "Held by every active user.",
  Auditor: "Reads who may do what, for internal and external audits.",
  Helpdesk: "Invites colleagues and resets their authenticator apps.",
  "Security officer": "Reviews access and forwards events to the security tools.",
  Integrations: "Connects other systems through service accounts, applications and webhooks.",
  "Notes editor": "Creates and shares notebooks for the whole organization.",
  Onboarding: "Prepares accounts and teams before the first day of a new colleague.",
  "Works council": "Sees the directory and the permission catalogue, without changing anything.",
  "Data protection coordinator for Germany, Austria and Switzerland":
    "Answers requests for information, keeps the records of processing and checks each quarter who still needs access to personal data.",
};

/** How many days ago the custom roles were last edited; the others never were. */
const ROLE_EDITED_DAYS_AGO: Readonly<Record<string, number>> = {
  Auditor: 3,
  Helpdesk: 0.1,
  "Security officer": 16,
  Integrations: 1,
  "Notes editor": 33,
  Onboarding: 0.02,
  "Works council": 8,
};

/** When a role was last edited. */
function roleEditedAt(name: string): string {
  const days = ROLE_EDITED_DAYS_AGO[name];
  return days === undefined ? CREATED : new Date(Date.now() - days * 86_400_000).toISOString();
}

function role(
  id: string,
  name: string,
  builtIn: NonNullable<Schema<"RolesAttributes">["builtIn"]> | null,
  permissions: readonly string[],
): Schema<"Roles"> {
  return {
    type: "roles",
    id,
    attributes: {
      name,
      description: ROLE_DESCRIPTIONS[name] ?? "",
      builtIn,
      createdAt: CREATED,
      updatedAt: roleEditedAt(name),
    },
    relationships: {
      permissions: { data: permissions.map((permission) => ({ type: "permissions", id: permission })) },
    },
  };
}

export const roles: Schema<"Roles">[] = [
  role("01900000-0002-76f7-876e-657200000000", "Owner", "owner", [
    ...PLATFORM_PERMISSIONS.map(([id]) => id),
    "notes.use",
    "notes.manage_notebooks",
  ]),
  role(
    "01900000-0002-7616-846d-696e00000000",
    "Admin",
    "admin",
    PLATFORM_PERMISSIONS.map(([id]) => id),
  ),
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
  role(testId(0x02, 0), "Onboarding", null, [
    "platform.view_directory",
    "platform.manage_users",
    "platform.manage_teams",
  ]),
  role(testId(0x02, 1), "Works council", null, ["platform.view_directory"]),
  role(testId(0x02, 2), "Data protection coordinator for Germany, Austria and Switzerland", null, [
    "platform.view_directory",
    "platform.view_access",
  ]),
  // Nobody holds it.
  role(testId(0x02, 3), "Contractor", null, ["notes.use"]),
];

export const permissions: Schema<"Permissions">[] = [
  ...PLATFORM_PERMISSIONS.map(([id, name, description]): Schema<"Permissions"> => ({
    type: "permissions",
    id,
    attributes: { name, description, namespace: "platform" },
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
    attributes: {
      name: "Manage notebooks",
      description: "Create, share and delete notebooks.",
      namespace: "notes",
    },
    relationships: { product: { data: { type: "products", id: "notes" } } },
  },
];

/** A role or permission given directly to a user, team or service account. */
export interface Assignment {
  readonly subject: { readonly type: "users" | "teams" | "service-accounts"; readonly id: string };
  readonly kind: "roles" | "permissions";
  readonly id: string;
  readonly shouldIncludeSubteams?: boolean;
}

/** The direct assignments of one role, by the kind of who holds it. */
function holdersOf(
  id: string,
  holders: Partial<Record<Assignment["subject"]["type"], readonly string[]>>,
): Assignment[] {
  return (["users", "teams", "service-accounts"] as const).flatMap((type) =>
    (holders[type] ?? []).map((subject) => ({ subject: { type, id: subject }, kind: "roles", id }) as const),
  );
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
    shouldIncludeSubteams: true,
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
    shouldIncludeSubteams: true,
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
    shouldIncludeSubteams: true,
  },
  // Every mix the list of roles shows: users, teams and service accounts, one or many, alone or together.
  // Owner
  ...holdersOf("01900000-0002-76f7-876e-657200000000", {
    users: [member(3)],
  }),
  // Admin
  ...holdersOf("01900000-0002-7616-846d-696e00000000", {
    users: [member(8), member(12)],
  }),
  // Auditor
  ...holdersOf("01900000-0002-7617-8564-69746f720000", {
    users: [member(5), member(19), member(33)],
    "service-accounts": ["01900000-0004-7736-8965-6d0000000000"],
  }),
  // Helpdesk
  ...holdersOf("01900000-0002-7686-856c-706465736b00", {
    users: [
      member(1),
      member(4),
      member(9),
      member(14),
      member(20),
      member(24),
      member(28),
      member(31),
      member(36),
      member(40),
      member(44),
      member(48),
    ],
    "service-accounts": ["01900000-0004-7636-8861-74626f740000"],
  }),
  // Security officer
  ...holdersOf("01900000-0002-7736-8563-757269747900", {
    users: [member(17)],
    teams: ["01900000-0003-7736-8f63-000000000000"],
  }),
  // Integrations
  ...holdersOf("01900000-0002-7696-8e74-6567a2e1a877", {
    "service-accounts": [
      "01900000-0004-7687-825f-73796e630000",
      "01900000-0004-76d6-8f6e-6974c1ab9924",
      "01900000-0004-7726-8570-6f7274696e67",
      "01900000-0004-7746-8572-7261666f726d",
    ],
  }),
  // Notes editor
  ...holdersOf("01900000-0002-76e6-8f74-6573ceaca33f", {
    users: [member(0), member(12), member(24), member(36)],
    teams: [
      "01900000-0003-7646-8174-610000000000",
      "01900000-0003-7736-816c-65738790847e",
      "01900000-0003-7706-856f-706c65000000",
    ],
    "service-accounts": ["01900000-0004-7626-8163-6b7570000000"],
  }),
  // Onboarding
  ...holdersOf(testId(0x02, 0), {
    teams: ["01900000-0003-7706-856f-706c65000000"],
  }),
  // Works council
  ...holdersOf(testId(0x02, 1), {
    users: [member(22), member(29), member(41)],
  }),
  // Data protection
  ...holdersOf(testId(0x02, 2), {
    users: [member(26)],
  }),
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
      description: "Cleans up test data every night",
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
      description:
        "Shared notebooks for the whole organization, from meeting notes to handbooks. Every note keeps its history, and teams decide who can read and change it.",
      websiteUrl: "https://example.com/products/notes",
      status: "available",
      isEnabled: true,
      localizedName: { en: "Notes", de: "Notizen" },
    },
  },
  {
    type: "products",
    id: LEGACY,
    attributes: {
      name: "Legacy",
      description:
        "The former archive for documents and decisions of the organization. It stays readable while its contents move to the other products.",
      status: "incompatible",
      statusReason: "the manifest is invalid: /permissions/0/name must match pattern ^[a-z][a-z0-9_]*$",
      isEnabled: true,
      localizedName: { en: "Legacy", de: "Altsystem" },
    },
  },
  {
    type: "products",
    id: "gateway",
    attributes: {
      name: "Gateway",
      description:
        "Approve, govern and audit every access of AI agents to your internal systems. Each call is tied to a person, checked against their permissions and can be stopped at once.",
      websiteUrl: "https://example.com/products/gateway",
      status: "available",
      isEnabled: true,
      localizedName: { en: "Gateway", de: "Gateway" },
    },
  },
  {
    type: "products",
    id: "connector",
    attributes: {
      name: "Connector",
      description:
        "Reach systems in your own network from Fundus Cloud, without exposing them to the internet. You run the connector yourself and decide which systems it may reach.",
      websiteUrl: "https://example.com/products/connector",
      status: "available",
      isEnabled: true,
      localizedName: { en: "Connector", de: "Connector" },
    },
  },
  {
    type: "products",
    id: "reports",
    attributes: {
      name: "Reports",
      description:
        "See how the agents of your organization work and which systems they use. Reports show trends over time and can be shared with your teams.",
      websiteUrl: "https://example.com/products/reports",
      status: "available",
      // The one product the organization has not enabled: only the overview of the products shows it.
      isEnabled: false,
      localizedName: { en: "Reports", de: "Berichte" },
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
 * `gateway` and `connector`, and `legacy`, which fails to load.
 */
export const modules: Schema<"Modules">[] = [
  moduleOf(NOTES, "Notes", 0),
  moduleOf("gateway", "Gateway", 1),
  moduleOf("connector", "Connector", 2),
  moduleOf(LEGACY, "Legacy", 3),
];

/** The modules of a tenant with one that offers addresses for the URL fields. */
export const modulesWithUrlSource: Schema<"Modules">[] = [
  ...modules,
  moduleOf("x-partners", "Partners", modules.length),
];

/** The modules of a tenant with one that offers a guided tour. */
export const modulesWithTour: Schema<"Modules">[] = [
  ...modules,
  moduleOf("x-guide", "Guide", modules.length),
];

/** The modules of a tenant with two that ask the person something after the sign-in, and one before them that fails to. */
export const modulesWithQuestions: Schema<"Modules">[] = [
  ...modules,
  moduleOf("x-unwell", "Unwell", modules.length),
  moduleOf("x-survey", "Survey", modules.length + 1),
  moduleOf("x-greeting", "Greeting", modules.length + 2),
];

/** The modules of a tenant with one that has pages among the organization's pages. */
export const modulesWithOrganizationPages: Schema<"Modules">[] = [
  ...modules,
  moduleOf("x-help", "Help", modules.length),
];

/** The modules of a tenant with one that provides the help of the installation. */
export const modulesWithSupport: Schema<"Modules">[] = [
  ...modules,
  moduleOf("x-support", "Support", modules.length),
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

/** The redirect URI the platform names for every identity provider of the organization. */
export const SSO_REDIRECT_URI = "https://kestrel.funduscloud.com/api/platform/v1/auth/sso/callback";

/** OIDC identity providers of the organization: one in use, one switched off. */
export const identityProviders: Schema<"IdentityProviders">[] = [
  {
    type: "identity-providers",
    id: "01900000-0010-7656-8e74-726100000000",
    attributes: {
      name: "Kestrel Entra ID",
      issuer: "https://login.microsoftonline.com/kestrel/v2.0",
      clientId: "6731de76-14a6-49ae-97bc-6eba6914391e",
      scopes: ["openid", "email", "profile"],
      emailDomains: ["kestrel.example"],
      status: "active",
      redirectUri: SSO_REDIRECT_URI,
      clientSecretUpdatedAt: CREATED,
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
  },
  {
    type: "identity-providers",
    id: "01900000-0010-7666-8f6b-746100000000",
    attributes: {
      name: "Partner Okta",
      issuer: "https://partner.okta.example",
      clientId: "0oa1fundus",
      scopes: ["openid", "email"],
      emailDomains: [],
      status: "disabled",
      redirectUri: SSO_REDIRECT_URI,
      clientSecretUpdatedAt: CREATED,
      createdAt: CREATED,
      updatedAt: CREATED,
    },
  },
];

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
        eventType: eventTypes[n % eventTypes.length] ?? "notes.notebook.created",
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

/** A PEM as the stories show it; no real certificate. */
function pemOf(body: string): string {
  return `-----BEGIN CERTIFICATE-----\n${body}\n-----END CERTIFICATE-----\n`;
}

/**
 * The customer services of the organization: one active, one disabled, both
 * with a valid manifest, and one whose manifest is invalid.
 */
export const customerServices: Schema<"CustomerServices">[] = [
  {
    type: "customer-services",
    id: "01900000-0013-7000-8000-000000000001",
    attributes: {
      slug: "x-invoices",
      name: "Invoices",
      url: "https://invoices.kestrel.example",
      certificateAuthority: pemOf("MIIBkTCCATegAwIBAgIUStoryInvoicesAuthority"),
      status: "active",
      manifestState: "valid",
      manifestReason: null,
      manifestFetchedAt: "2026-12-18T07:40:00.000Z",
      createdAt: "2026-11-02T09:15:00.000Z",
      updatedAt: "2026-12-01T14:30:00.000Z",
    },
    relationships: { serviceAccount: { data: null } },
  },
  {
    type: "customer-services",
    id: "01900000-0013-7000-8000-000000000002",
    attributes: {
      slug: "x-expenses",
      name: "Expenses",
      url: "https://expenses.kestrel.example:8443/api",
      certificateAuthority: pemOf("MIIBkTCCATegAwIBAgIUStoryExpensesAuthority"),
      status: "disabled",
      manifestState: "valid",
      manifestReason: null,
      manifestFetchedAt: "2026-12-18T07:40:00.000Z",
      createdAt: "2026-11-20T11:00:00.000Z",
      updatedAt: "2026-11-21T08:45:00.000Z",
    },
    relationships: { serviceAccount: { data: null } },
  },
  {
    type: "customer-services",
    id: "01900000-0013-7000-8000-000000000003",
    attributes: {
      slug: "x-payroll",
      name: "Payroll",
      url: "https://payroll.kestrel.example",
      certificateAuthority: pemOf("MIIBkTCCATegAwIBAgIUStoryPayrollAuthority"),
      status: "active",
      manifestState: "invalid",
      manifestReason: "the manifest does not fit: a customer service declares no SpiceDB schema",
      manifestFetchedAt: null,
      createdAt: "2026-12-10T10:20:00.000Z",
      updatedAt: "2026-12-10T10:20:00.000Z",
    },
    relationships: { serviceAccount: { data: null } },
  },
];

/** A customer module of the organization (`GET /organization/customer-modules`). */
function customerModuleOf(
  index: number,
  slug: string,
  name: string,
  status: "active" | "disabled" = "active",
): Schema<"CustomerModules"> {
  return {
    type: "customer-modules",
    id: `01900000-0014-7000-8000-${String(index).padStart(12, "0")}`,
    attributes: {
      slug,
      name,
      description: "",
      url: `https://${slug.slice(2)}.kestrel.example/module`,
      status,
      createdAt: daysAgo(30 - index),
      updatedAt: daysAgo(20 - index),
    },
  };
}

/**
 * The customer modules of the organization, served by `sampleModules.tsx`:
 * `x-banner-a` and `x-banner-b` want the one banner of `notes`, `x-broken`
 * is defective, `x-outdated` has a plugin for a version that is not
 * offered, and `x-archive` is switched off.
 */
export const customerModules: Schema<"CustomerModules">[] = [
  customerModuleOf(1, "x-banner-a", "Banner A"),
  customerModuleOf(2, "x-banner-b", "Banner B"),
  customerModuleOf(3, "x-broken", "Broken"),
  customerModuleOf(4, "x-outdated", "Outdated"),
  customerModuleOf(5, "x-archive", "Archive", "disabled"),
];

/** The module list of a tenant with every active customer module of `customerModules` after `modules`. */
export const modulesWithCustomerModules: Schema<"Modules">[] = [
  ...modules,
  ...customerModules
    .filter(({ attributes }) => attributes.status === "active")
    .map(({ attributes }, index) =>
      moduleOf(attributes.slug ?? "", attributes.name ?? "", modules.length + index),
    ),
];

/** The same with the extension that has a page for the products of the installation. */
export const modulesWithProductsPage: Schema<"Modules">[] = [
  ...modulesWithCustomerModules,
  moduleOf("cloud", "Fundus Cloud", modulesWithCustomerModules.length),
];

/** The certificate of the organization's own authority (`GET /organization/certificate-authority`). */
export const certificateAuthority: Schema<"CertificateAuthorities"> = {
  type: "certificate-authorities",
  id: "01900000-0001-7413-8100-000000000000",
  attributes: {
    certificate: pemOf("MIIBszCCAVmgAwIBAgIUStoryTenantAuthorityOfKestrel"),
    subject: "CN=Fundus tenant 01900000-0001-7413-8100-000000000000",
    fingerprintSha256:
      "3F:A2:9C:11:0B:7E:54:D8:6A:21:C3:9F:E0:47:B5:12:88:6D:F4:2A:91:0C:7B:E3:55:18:AF:60:D2:4C:93:7E",
    validFrom: "2026-10-01T00:00:00.000Z",
    validUntil: "2046-09-26T00:00:00.000Z",
  },
};

/** An organization that is a demo: every feature of the platform that is off there, and where "Talk to Us" leads, whose clicks the installation wants to know. */
export const IN_DEMO: { readonly demoMode: IDemoModeState } = {
  demoMode: {
    status: "active",
    offFeatures: Object.values(PLATFORM_FEATURES).map((name) => `platform.${name}`),
    contactUrl: "https://example.com/contact",
    isContactReported: true,
  },
};
