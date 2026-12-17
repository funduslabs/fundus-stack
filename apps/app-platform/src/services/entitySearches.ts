import { valueOrThrow } from "@fundusstack/platform-sdk/react";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";
import type { IEntitySearch } from "../interfaces/IEntitySearch.ts";
import { MANAGE_APPLICATIONS } from "../organization/ApplicationsPage.tsx";
import { MANAGE_WEBHOOKS } from "../pages/webhooks/manageWebhooks.ts";
import { webhookPath } from "../pages/webhooks/webhooksPath.ts";

/** Objects per kind in the menu. */
const HITS = 5;

/** Webhooks the menu filters itself: the platform has no search for them. */
const WEBHOOKS_READ = 100;

/** The path of an object below a list page. */
const pathOf = (list: string, id: string): string => `${list}/${encodeURIComponent(id)}`;

/** Only the text that is not empty. */
const optional = (text: string | undefined): { description?: string } =>
  text === undefined || text === "" ? {} : { description: text };

/**
 * What the command menu searches, in this order: users, teams, roles,
 * service accounts, applications (which open filtered in their list, as
 * they have no page) and webhooks (matched by endpoint and description).
 * Each `find` runs as a `queryFn` and throws the `FundusError` of a failed search.
 *
 * @returns The kinds of objects.
 */
export function entitySearches(): readonly IEntitySearch[] {
  return [
    userSearch(),
    teamSearch(),
    roleSearch(),
    serviceAccountSearch(),
    applicationSearch(),
    webhookSearch(),
  ];
}

/** The users by name or e-mail address. */
function userSearch(): IEntitySearch {
  return {
    id: "users",
    heading: (i18n) => i18n.t("users.title"),
    icon: "user",
    permission: PLATFORM_PERMISSIONS.viewDirectory,
    find: async (client, text, signal) => {
      const page = await client.users
        .page({ filter: { search: text }, pageSize: HITS, signal })
        .then(valueOrThrow);
      return page.items.map((user) => ({
        id: user.id,
        label: user.displayName ?? user.email ?? user.id,
        ...optional(user.email),
        path: pathOf("/organization/users", user.id),
      }));
    },
  };
}

/** The teams by name. */
function teamSearch(): IEntitySearch {
  return {
    id: "teams",
    heading: (i18n) => i18n.t("orgAccess.teams.title"),
    icon: "users",
    permission: PLATFORM_PERMISSIONS.viewDirectory,
    find: async (client, text, signal) => {
      const page = await client.teams
        .page({ filter: { search: text }, pageSize: HITS, signal })
        .then(valueOrThrow);
      return page.items.map((team) => ({
        id: team.id,
        label: team.name ?? team.id,
        ...optional(team.description),
        path: pathOf("/organization/teams", team.id),
      }));
    },
  };
}

/** The roles by name. */
function roleSearch(): IEntitySearch {
  return {
    id: "roles",
    heading: (i18n) => i18n.t("orgAccess.roles.title"),
    icon: "shield",
    permission: PLATFORM_PERMISSIONS.viewAccess,
    find: async (client, text, signal) => {
      const page = await client.roles
        .page({ filter: { search: text }, pageSize: HITS, signal })
        .then(valueOrThrow);
      return page.items.map((role) => ({
        id: role.id,
        label: role.name ?? role.id,
        ...optional(role.description),
        path: pathOf("/organization/roles", role.id),
      }));
    },
  };
}

/** The service accounts by name. */
function serviceAccountSearch(): IEntitySearch {
  return {
    id: "serviceAccounts",
    heading: (i18n) => i18n.t("serviceAccounts.title"),
    icon: "bot",
    permission: "platform.manage_service_accounts",
    find: async (client, text, signal) => {
      const page = await client.serviceAccounts
        .page({ filter: { search: text }, pageSize: HITS, signal })
        .then(valueOrThrow);
      return page.items.map((account) => ({
        id: account.id,
        label: account.name ?? account.id,
        ...optional(account.description),
        path: pathOf("/organization/service-accounts", account.id),
      }));
    },
  };
}

/** The applications by name; they open filtered in their list. */
function applicationSearch(): IEntitySearch {
  return {
    id: "applications",
    heading: (i18n) => i18n.t("applications.title"),
    icon: "app-window",
    permission: MANAGE_APPLICATIONS,
    find: async (client, text, signal) => {
      const page = await client.applications
        .page({ filter: { search: text }, pageSize: HITS, signal })
        .then(valueOrThrow);
      return page.items.map((application) => ({
        id: application.id,
        label: application.clientName ?? application.id,
        description: application.id,
        path: "/organization/applications",
        search: { search: application.clientName ?? application.id },
      }));
    },
  };
}

/** The webhooks by endpoint and description, filtered here. */
function webhookSearch(): IEntitySearch {
  return {
    id: "webhooks",
    heading: (i18n) => i18n.t("webhooks.title"),
    icon: "webhook",
    permission: MANAGE_WEBHOOKS,
    find: async (client, text, signal) => {
      const page = await client.webhookSubscriptions
        .page({ pageSize: WEBHOOKS_READ, signal })
        .then(valueOrThrow);
      const words = text.toLowerCase();
      return page.items
        .filter((webhook) => `${webhook.url} ${webhook.description ?? ""}`.toLowerCase().includes(words))
        .slice(0, HITS)
        .map((webhook) => ({
          id: webhook.id,
          label: webhook.url ?? webhook.id,
          ...optional(webhook.description),
          path: webhookPath(webhook.id),
        }));
    },
  };
}
