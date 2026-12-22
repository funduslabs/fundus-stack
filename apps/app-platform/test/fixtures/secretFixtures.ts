import type { components } from "@fundusstack/platform-sdk";
import { testId } from "./testId.ts";

/** A resource of the OpenAPI document of `service-platform`, by schema name. */
type Schema<Name extends keyof components["schemas"]> = components["schemas"][Name];

const CREATED = "2026-11-01T09:00:00Z";
const UPDATED = "2026-12-01T10:30:00Z";

const OWNER = "01900000-0000-7616-8461-000000000000";
const MEMBER = "01900000-0000-7626-8f62-000000000000";
const PLATFORM_TEAM = "01900000-0003-7706-8c61-74666f726d00";
const CI = "01900000-0004-7636-8900-000000000000";

/** The ids of the folders the stories use. */
export const ROOT = testId(0x16, 0);
export const MCP = testId(0x16, 1);
export const PAYMENTS = testId(0x16, 2);
export const PAYMENTS_DB = testId(0x16, 3);
export const STAGING = testId(0x16, 4);

/** The ids of the secret sources of the stories. */
export const OPS_VAULT = testId(0x17, 1);
export const DOWN_VAULT = testId(0x17, 2);

function folder(id: string, path: string, parent: string | null): Schema<"SecretFolders"> {
  return {
    type: "secret-folders",
    id,
    attributes: {
      name: path.slice(path.lastIndexOf("/") + 1),
      path,
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
    relationships: { parent: { data: parent === null ? null : { type: "secret-folders", id: parent } } },
  };
}

/** The folders: three of the internal store below the root, and one backed by a source. */
export const secretFolders: Schema<"SecretFolders">[] = [
  folder(ROOT, "/", null),
  folder(MCP, "/mcp", ROOT),
  folder(PAYMENTS, "/payments", ROOT),
  {
    ...folder(PAYMENTS_DB, "/payments/db", PAYMENTS),
    attributes: {
      ...folder(PAYMENTS_DB, "/payments/db", PAYMENTS).attributes,
      sourceName: "Ops vault",
      sourcePath: "/kv/payments",
    },
    relationships: {
      parent: { data: { type: "secret-folders", id: PAYMENTS } },
      source: { data: { type: "secret-sources", id: OPS_VAULT } },
    },
  },
  folder(STAGING, "/staging", ROOT),
];

function secret(n: number, name: string, inFolder: string, path: string) {
  return {
    type: "secrets",
    id: testId(0x18, n),
    attributes: {
      name,
      path,
      reference: `secret:/${path === "/" ? "" : path}/${name}`,
      version: `v${n}-1`,
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
    relationships: {
      folder: { data: { type: "secret-folders", id: inFolder } },
      updatedBy: { data: { type: "users", id: OWNER } },
    },
  } satisfies Schema<"Secrets">;
}

/** The secrets of the internal store, without their values. */
export const secrets: Schema<"Secrets">[] = [
  secret(1, "SLACK_BOT_TOKEN", ROOT, "/"),
  secret(2, "GITHUB_TOKEN", MCP, "/mcp"),
  secret(3, "STRIPE_API_KEY", PAYMENTS, "/payments"),
  secret(4, "STRIPE_WEBHOOK_SECRET", PAYMENTS, "/payments"),
];

/** The secret sources; the second one never answers. */
export const secretSources: Schema<"SecretSources">[] = [
  {
    type: "secret-sources",
    id: OPS_VAULT,
    attributes: {
      slug: "ops-vault",
      name: "Ops vault",
      url: "https://vault.kestrel.example/fundus",
      isMtlsEnabled: true,
      configurationUrl: "https://vault.kestrel.example/ui",
      createdAt: CREATED,
      updatedAt: UPDATED,
    },
  },
  {
    type: "secret-sources",
    id: DOWN_VAULT,
    attributes: {
      slug: "legacy-vault",
      name: "Legacy vault",
      url: "https://legacy.kestrel.example/secrets",
      isMtlsEnabled: false,
      configurationUrl: null,
      createdAt: CREATED,
      updatedAt: CREATED,
    },
  },
];

/** What the source "Ops vault" holds, by path; a name in lower case is a secret no reference can name. */
export const sourceTree: Readonly<Record<string, readonly { kind: "secret" | "folder"; name: string }[]>> = {
  "/": [
    { kind: "folder", name: "kv" },
    { kind: "folder", name: "transit" },
  ],
  "/kv": [
    { kind: "folder", name: "payments" },
    { kind: "secret", name: "ZONE" },
  ],
  "/kv/payments": [
    { kind: "secret", name: "DATABASE_PASSWORD" },
    { kind: "folder", name: "replica" },
    { kind: "secret", name: "db-legacy" },
  ],
  "/kv/payments/replica": [{ kind: "secret", name: "REPLICA_PASSWORD" }],
  "/transit": [],
};

/** Who was given which right on a folder. */
export const secretFolderGrants: { folder: string; grant: Schema<"SecretFolderGrants"> }[] = [
  grantOf(1, { folder: ROOT, path: "/", right: "list", type: "teams", id: PLATFORM_TEAM, subteams: true }),
  grantOf(2, { folder: PAYMENTS, path: "/payments", right: "write", type: "users", id: MEMBER }),
  grantOf(3, { folder: PAYMENTS, path: "/payments", right: "use", type: "service-accounts", id: CI }),
];

function grantOf(
  n: number,
  given: {
    folder: string;
    path: string;
    right: Schema<"SecretRight">;
    type: string;
    id: string;
    subteams?: boolean;
  },
): { folder: string; grant: Schema<"SecretFolderGrants"> } {
  return {
    folder: given.folder,
    grant: {
      type: "secret-folder-grants",
      id: testId(0x19, n),
      attributes: {
        right: given.right,
        path: given.path,
        shouldIncludeSubteams: given.subteams === true,
        createdAt: CREATED,
      },
      relationships: { principal: { data: { type: given.type, id: given.id } } },
    },
  };
}

function binding(n: number, reference: string, consumer: string, object: string | null) {
  return {
    type: "secret-bindings",
    id: testId(0x1a, n),
    attributes: {
      reference,
      object,
      declaredName: object === null ? "PAYMENT_KEY" : null,
      createdAt: UPDATED,
    },
    relationships: { consumer: { data: { type: "service-accounts", id: consumer } } },
  } satisfies Schema<"SecretBindings">;
}

/** Which services use which secret: products by their slug, a customer service by its account. */
export const secretBindings: Schema<"SecretBindings">[] = [
  binding(1, "secret://payments/STRIPE_API_KEY", "connector", "connector/connection:7"),
  binding(2, "secret://payments/STRIPE_API_KEY", CI, null),
  binding(3, "secret://payments/db/DATABASE_PASSWORD", "mcp-gateway", "mcp_gateway/server:123"),
];
