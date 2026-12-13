import type { EventAudience, FundusEvent } from "@funduslabs/core";
import { spiceDbPermissionOf, type TenantPermission } from "../authorization/index.ts";

/** Prefix of tenant ids; events of the operator partition reach no stream. */
const TENANT_ID_PREFIX = "ten_";

/**
 * The tenant-wide right whose holders administer what the events of a
 * namespace are about.
 */
const ADMIN_PERMISSION_OF_NAMESPACE: Readonly<Record<string, TenantPermission>> = {
  user: "platform.manage_users",
  invitation: "platform.manage_users",
  session: "platform.manage_users",
  sign_in: "platform.manage_users",
  mfa_factor: "platform.manage_users",
  recovery_codes: "platform.manage_users",
  team: "platform.manage_teams",
  role: "platform.manage_access",
  permission: "platform.manage_access",
  service_account: "platform.manage_service_accounts",
  application: "platform.manage_applications",
  authorized_application: "platform.manage_applications",
  webhook_subscription: "platform.manage_webhooks",
  product: "platform.manage_organization",
  organization: "platform.manage_organization",
  tenant: "platform.manage_organization",
};

/** Namespaces of events about the acting user's own sign-in, sessions and authenticator apps. */
const OWN_NAMESPACES = new Set([
  "session",
  "sign_in",
  "mfa_factor",
  "recovery_codes",
  "authorized_application",
]);

/** Prefix of the API tokens of service accounts; other tokens belong to users. */
const API_TOKEN_PREFIX = "apt_";

/**
 * The audience of a platform event of a tenant: whoever
 * administers what it is about (`permission` on the tenant: users and
 * invitations, teams, access, service accounts, applications, webhooks,
 * enabled products, the organization), and the users, service accounts and teams
 * it is about (`userId`, `serviceAccountId`, `ownerId`, `principalId`,
 * `memberId`, `subjectId`, `teamId`; the acting user for its own sessions,
 * sign-ins and authenticator apps). Events of another namespace and of the
 * operator partition have none.
 */
export function platformAudienceOf(event: FundusEvent): readonly EventAudience[] | undefined {
  if (!event.tenantId.startsWith(TENANT_ID_PREFIX)) return undefined;
  const namespace = event.type.slice(0, event.type.indexOf("."));
  const data = isRecord(event.data) ? event.data : {};
  const permission =
    namespace === "token" ? tokenAdminPermissionOf(data) : ADMIN_PERMISSION_OF_NAMESPACE[namespace];
  if (permission === undefined) return undefined;
  const audience: EventAudience[] = [
    { kind: "permission", resource: `tenant:${event.tenantId}`, permission: spiceDbPermissionOf(permission) },
  ];
  const principals = new Set<string>();
  for (const key of ["userId", "serviceAccountId", "ownerId", "principalId"]) {
    const id = data[key];
    if (typeof id === "string") principals.add(id);
  }
  for (const [typeKey, idKey] of [
    ["memberType", "memberId"],
    ["subjectType", "subjectId"],
  ] as const) {
    const id = data[idKey];
    if (typeof id !== "string") continue;
    if (data[typeKey] === "team") audience.push({ kind: "team", id });
    else principals.add(id);
  }
  if (OWN_NAMESPACES.has(namespace) && event.actor.type === "user") principals.add(event.actor.id);
  if (typeof data["teamId"] === "string") audience.push({ kind: "team", id: data["teamId"] });
  for (const id of principals) audience.push({ kind: "user", id });
  return audience;
}

/** Token events: API tokens are administered with service accounts, other tokens with users. */
function tokenAdminPermissionOf(data: Readonly<Record<string, unknown>>): TenantPermission {
  const tokenId = data["tokenId"];
  const serviceAccount =
    data["principalType"] === "service_account" ||
    (typeof tokenId === "string" && tokenId.startsWith(API_TOKEN_PREFIX));
  return serviceAccount ? "platform.manage_service_accounts" : "platform.manage_users";
}

/** Whether a value is a plain object. */
function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
