import { valueOrThrow } from "@fundusstack/platform-sdk/react";
import type { PlatformClient } from "@fundusstack/platform-sdk";
import type { HostI18n } from "../i18n/createHostI18n.ts";
import { MANAGE_APPLICATIONS } from "../organization/ApplicationsPage.tsx";
import { PLATFORM_PERMISSIONS } from "../organization/useCan.ts";
import { MANAGE_WEBHOOKS } from "../pages/webhooks/manageWebhooks.ts";
import { webhookPath } from "../pages/webhooks/webhooksPath.ts";

/** An object a search found: what the command menu shows and where it opens. */
export interface EntityHit {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly path: string;
  /** Search parameters of `path`, e.g. `{ search: "Claude" }`. */
  readonly search?: Readonly<Record<string, string>>;
}

/** A kind of object the command menu searches on the platform. */
export interface EntitySearch {
  readonly id: string;
  readonly heading: (i18n: HostI18n) => string;
  /** A name of the `@fundusstack/ui` icon set. */
  readonly icon: string;
  /** The tenant-wide permission that reads these objects; without it the menu does not ask. */
  readonly permission: string;
  /** At most `HITS` objects matching `text` (two characters or more). */
  readonly find: (client: PlatformClient, text: string, signal: AbortSignal) => Promise<readonly EntityHit[]>;
}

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
 */
export const entitySearches: readonly EntitySearch[] = [
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
];
