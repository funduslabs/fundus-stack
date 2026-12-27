import type { IEventAudience, IEventEnvelope } from "@fundusstack/platform-sdk/core";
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
  identity_provider: "platform.manage_identity_providers",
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

/** Keys of an event's data that name a user or a service account. */
const PRINCIPAL_KEYS: readonly string[] = ["userId", "serviceAccountId", "ownerId", "principalId"] as const;

/** Keys of an event's data that name a member or subject and its type, which may be a team. */
const SUBJECT_KEYS = [
  ["memberType", "memberId"],
  ["subjectType", "subjectId"],
] as const;

/**
 * The audience of a platform event of a tenant: whoever
 * administers what it is about (`permission` on the tenant: users and
 * invitations, teams, access, service accounts, applications, webhooks, identity providers,
 * enabled products, customer services, customer modules, the organization), and the users, service accounts and teams
 * it is about (`userId`, `serviceAccountId`, `ownerId`, `principalId`,
 * `memberId`, `subjectId`, `teamId`; the acting user for its own sessions,
 * sign-ins and authenticator apps). Events of another resource and events
 * about the work of operators (`isOperatorEvent`) have none.
 *
 * @param event - The envelope of the platform event.
 * @returns The audience, or `undefined` when the event has none.
 */
export function platformAudienceOf(event: IEventEnvelope): readonly IEventAudience[] | undefined {
  // Events about the work of operators reach no stream.
  if (isOperatorEvent(event)) return undefined;
  const resource = event.type.split(".")[1] ?? "";
  const data = isRecord(event.data) ? event.data : {};
  const permission = ADMIN_PERMISSION_OF_RESOURCE[resource];
  if (permission === undefined) return undefined;
  const principals = new Set(principalIdsOf(data));
  if (OWN_RESOURCES.includes(resource) && event.actor.type === "user") principals.add(event.actor.id);
  const teamId = data["teamId"];
  return [
    { kind: "permission", resource: `tenant:${event.tenantId}`, permission: spiceDbPermissionOf(permission) },
    ...subjectIdsOf(data, "team").map((id) => ({ kind: "team" as const, id })),
    ...(typeof teamId === "string" ? [{ kind: "team" as const, id: teamId }] : []),
    ...[...principals].map((id) => ({ kind: "user" as const, id })),
  ];
}

/** The users and service accounts an event's data names, in the order of `PRINCIPAL_KEYS` and `SUBJECT_KEYS`. */
function principalIdsOf(data: Readonly<Record<string, unknown>>): readonly string[] {
  const named = PRINCIPAL_KEYS.map((key) => data[key]).filter((id) => typeof id === "string");
  return [...named, ...subjectIdsOf(data, "principal")];
}

/** The ids of the members and subjects an event's data names that are teams, or that are not. */
function subjectIdsOf(
  data: Readonly<Record<string, unknown>>,
  kind: "team" | "principal",
): readonly string[] {
  return SUBJECT_KEYS.flatMap(([typeKey, idKey]) => {
    const id = data[idKey];
    const isTeam = data[typeKey] === "team";
    return typeof id === "string" && isTeam === (kind === "team") ? [id] : [];
  });
}

/** Whether a value is a plain object. */
function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
