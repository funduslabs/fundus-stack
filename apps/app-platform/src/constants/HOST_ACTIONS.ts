import { MANAGE_WEBHOOKS } from "../pages/webhooks/manageWebhooks.ts";
import { PLATFORM_PERMISSIONS } from "./PLATFORM_PERMISSIONS.ts";

/**
 * The platform's actions in the command menu, each opening the dialog of
 * its page: the key of its label, the key of further words the search
 * matches (e.g. "add new"), a name of the `@fundusstack/ui` icon set, the
 * page and the `action` that page answers with `useRequestedAction`, as a
 * product's `commands` do, and the tenant-wide permission the action needs
 * (hiding only, the API decides).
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
    permission: PLATFORM_PERMISSIONS.manageTeams,
  },
  {
    id: "create-role",
    label: "commandMenu.actions.createRole",
    keywords: "commandMenu.keywords.create",
    icon: "shield",
    path: "/organization/roles",
    action: "create",
    permission: PLATFORM_PERMISSIONS.manageAccess,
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
    permission: MANAGE_WEBHOOKS,
  },
] as const;
