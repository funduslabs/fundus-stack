import type { IHostAction } from "../interfaces/IHostAction.ts";
import { MODULES_AND_SERVICES_PATH } from "./MODULES_AND_SERVICES_PATH.ts";

/**
 * The platform's actions in the command menu, each opening the dialog of
 * its page: the key of its label, the key of further words the search
 * matches (e.g. "add new"), a name of the `@fundusstack/module-sdk/components` icon set, the
 * page and the `action` that page answers with `useRequestedAction`, as a
 * product's `commands` do, and the tenant-wide permission the action needs,
 * or several of which it needs one (hiding only, the API decides).
 */
export const HOST_ACTIONS = [
  {
    id: "invite-user",
    label: "commandMenu.actions.inviteUser",
    keywords: "commandMenu.keywords.invite",
    icon: "mail",
    path: "/organization/users",
    action: "invite",
    permission: "platform.manage_users",
  },
  {
    id: "create-team",
    label: "commandMenu.actions.createTeam",
    keywords: "commandMenu.keywords.create",
    icon: "users",
    path: "/organization/teams",
    action: "create",
    permission: "platform.manage_teams",
  },
  {
    id: "create-role",
    label: "commandMenu.actions.createRole",
    keywords: "commandMenu.keywords.create",
    icon: "shield",
    path: "/organization/roles",
    action: "create",
    permission: "platform.manage_access",
  },
  {
    id: "create-service-account",
    label: "commandMenu.actions.createServiceAccount",
    keywords: "commandMenu.keywords.create",
    icon: "bot",
    path: "/organization/service-accounts",
    action: "create",
    permission: "platform.manage_service_accounts",
  },
  {
    id: "create-webhook",
    label: "commandMenu.actions.createWebhook",
    keywords: "commandMenu.keywords.create",
    icon: "webhook",
    path: "/organization/webhooks",
    action: "create",
    permission: "platform.manage_webhooks",
  },
  {
    id: "create-identity-provider",
    label: "commandMenu.actions.createIdentityProvider",
    keywords: "commandMenu.keywords.create",
    icon: "lock",
    path: "/organization/identity-providers",
    action: "create",
    permission: "platform.manage_identity_providers",
  },
  {
    id: "create-secret",
    label: "commandMenu.actions.createSecret",
    keywords: "commandMenu.keywords.createSecret",
    icon: "key",
    path: "/organization/secrets",
    action: "create",
    permission: "platform.manage_secrets",
  },
  {
    id: "create-secret-source",
    label: "commandMenu.actions.createSecretSource",
    keywords: "commandMenu.keywords.createSecretSource",
    icon: "database",
    path: "/organization/secrets/sources",
    action: "create",
    permission: "platform.manage_secrets",
  },
  {
    id: "certificate-authority",
    label: "commandMenu.actions.certificateAuthority",
    keywords: "commandMenu.keywords.certificateAuthority",
    icon: "shield-check",
    path: MODULES_AND_SERVICES_PATH,
    action: "certificate-authority",
    anyPermission: ["platform.manage_modules", "platform.manage_services"],
  },
] as const satisfies readonly IHostAction[];
