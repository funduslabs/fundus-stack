import type { IEventAudience, IEventEnvelope } from "@fundusstack/core";
import { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";
import type { ITenantPermission } from "../interfaces/ITenantPermission.ts";
import { isOperatorEvent } from "./isOperatorEvent.ts";

/**
 * The tenant-wide right whose holders administer what the events of a
 * resource are about.
 */
const ADMIN_PERMISSION_OF_RESOURCE: Readonly<Record<string, ITenantPermission>> = {
  user: "platform.manage_users",
  invitation: "platform.manage_users",
  session: "platform.manage_users",
  token: "platform.manage_users",
  sign_in: "platform.manage_users",
  mfa_factor: "platform.manage_users",
  recovery_codes: "platform.manage_users",
  team: "platform.manage_teams",
  role: "platform.manage_access",
  permission: "platform.manage_access",
  service_account: "platform.manage_service_accounts",
  service_account_credential: "platform.manage_service_accounts",
  application: "platform.manage_applications",
  authorized_application: "platform.manage_applications",
  webhook_subscription: "platform.manage_webhooks",
  customer_service: "platform.manage_services",
  customer_module: "platform.manage_modules",
  product: "platform.manage_organization",
  organization: "platform.manage_organization",
  tenant: "platform.manage_organization",
} as const;

/** Resources of events about the acting user's own sign-in, sessions and authenticator apps. */
const OWN_RESOURCES: readonly string[] = [
  "session",
  "sign_in",
  "mfa_factor",
  "recovery_codes",
  "authorized_application",
] as const;

/**
 * The audience of a platform event of a tenant: whoever
 * administers what it is about (`permission` on the tenant: users and
 * invitations, teams, access, service accounts, applications, webhooks,
 * enabled products, customer services, customer modules, the organization), and the users, service accounts and teams
 * it is about (`userId`, `serviceAccountId`, `ownerId`, `principalId`,
 * `memberId`, `subjectId`, `teamId`; the acting user for its own sessions,
 * sign-ins and authenticator apps). Events of another resource and events
 * about the work of operators (`isOperatorEvent`) have none.
 */
export function platformAudienceOf(event: IEventEnvelope): readonly IEventAudience[] | undefined {
  // Events about the work of operators reach no stream.
  if (isOperatorEvent(event)) return undefined;
  const resource = event.type.split(".")[1] ?? "";
  const data = isRecord(event.data) ? event.data : {};
  const permission = ADMIN_PERMISSION_OF_RESOURCE[resource];
  if (permission === undefined) return undefined;
  const audience: IEventAudience[] = [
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
  if (OWN_RESOURCES.includes(resource) && event.actor.type === "user") principals.add(event.actor.id);
  if (typeof data["teamId"] === "string") audience.push({ kind: "team", id: data["teamId"] });
  for (const id of principals) audience.push({ kind: "user", id });
  return audience;
}

/** Whether a value is a plain object. */
function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
