import type { HostI18n } from "../i18n/createHostI18n.ts";
import { MANAGE_WEBHOOKS } from "../pages/webhooks/manageWebhooks.ts";
import { PLATFORM_PERMISSIONS } from "../organization/useCan.ts";

/**
 * An action of the platform in the command menu: the page that does it and
 * the `action` that page answers with `useRequestedAction`, as a product's
 * `commands` do.
 */
export interface HostAction {
  readonly id: string;
  readonly label: (i18n: HostI18n) => string;
  /** Further words the search matches, e.g. "add new". */
  readonly keywords: (i18n: HostI18n) => string;
  /** A name of the `@fundusstack/ui` icon set. */
  readonly icon: string;
  readonly path: string;
  readonly action: string;
  /** The tenant-wide permission the action needs; hiding only, the API decides. */
  readonly permission: string;
}

/** The platform's actions, each opening the dialog of its page. */
export const hostActions: readonly HostAction[] = [
  {
    id: "invite-user",
    label: (i18n) => i18n.t("commandMenu.actions.inviteUser"),
    keywords: (i18n) => i18n.t("commandMenu.keywords.invite"),
    icon: "mail",
    path: "/organization/users",
    action: "invite",
    permission: "platform.manage_users",
  },
  {
    id: "create-team",
    label: (i18n) => i18n.t("commandMenu.actions.createTeam"),
    keywords: (i18n) => i18n.t("commandMenu.keywords.create"),
    icon: "users",
    path: "/organization/teams",
    action: "create",
    permission: PLATFORM_PERMISSIONS.manageTeams,
  },
  {
    id: "create-role",
    label: (i18n) => i18n.t("commandMenu.actions.createRole"),
    keywords: (i18n) => i18n.t("commandMenu.keywords.create"),
    icon: "shield",
    path: "/organization/roles",
    action: "create",
    permission: PLATFORM_PERMISSIONS.manageAccess,
  },
  {
    id: "create-service-account",
    label: (i18n) => i18n.t("commandMenu.actions.createServiceAccount"),
    keywords: (i18n) => i18n.t("commandMenu.keywords.create"),
    icon: "bot",
    path: "/organization/service-accounts",
    action: "create",
    permission: "platform.manage_service_accounts",
  },
  {
    id: "create-webhook",
    label: (i18n) => i18n.t("commandMenu.actions.createWebhook"),
    keywords: (i18n) => i18n.t("commandMenu.keywords.create"),
    icon: "webhook",
    path: "/organization/webhooks",
    action: "create",
    permission: MANAGE_WEBHOOKS,
  },
];
