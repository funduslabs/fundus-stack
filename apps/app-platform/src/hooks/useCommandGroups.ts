import { type IUsePluginResult, platformCommands, usePlugin } from "@fundusstack/module-sdk";
import type { ICommandMenuGroup, ICommandMenuItem } from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import type { HostModule } from "../interfaces/hostState.ts";
import { type HostContextValue, useHost } from "../providers/HostProvider.tsx";
import { type ModuleNavigationEntry, useModuleNavigation, useOpenModules } from "./useCurrentModule.ts";
import type { HostI18n } from "../services/createHostI18n.ts";
import { hostNavigationOf } from "../router/hostNavigationOf.ts";
import { hostActions } from "../services/hostActions.ts";
import { type EntityResults, useEntitySearch } from "./useEntitySearch.ts";

/** Opens a path of the console, with search parameters such as `{ action: "create" }`. */
type Go = (path: string, search?: Readonly<Record<string, string>>) => () => void;

/** The groups of the command menu and whether the platform is still being searched. */
export interface CommandGroups {
  readonly groups: readonly ICommandMenuGroup[];
  readonly isSearching: boolean;
}

/** The modules the user can open, their navigation and their enabled plugins of `platform.command-menu.commands`. */
interface ModuleCommands {
  readonly modules: readonly HostModule[];
  readonly navigationOf: (slug: string) => ModuleNavigationEntry[];
  readonly commands: IUsePluginResult<typeof platformCommands>;
}

/** Words of a text for the search, e.g. the translated keywords of an action. */
const wordsOf = (text: string): string[] => text.split(/\s+/u).filter(Boolean);

/**
 * The command menu's groups for what the user typed: the actions of the
 * platform and the commands of the modules, every page of the
 * sidebar (and the modules' navigation), the account, and the objects the
 * platform found. Only what the user's permissions show; the API decides.
 * @param search What the user typed.
 * @returns The groups, in this order, and whether a search is running.
 */
export function useCommandGroups(search: string): CommandGroups {
  const host = useHost();
  const navigate = useNavigate();
  const { results, isSearching } = useEntitySearch(search);
  const ofModules: ModuleCommands = {
    modules: useOpenModules(),
    navigationOf: useModuleNavigation(),
    commands: usePlugin(platformCommands),
  };
  const go: Go = (path, params) => () =>
    void navigate({ to: path, ...(params === undefined ? {} : { search: params }) });
  const { i18n } = host;
  return {
    groups: [
      {
        id: "actions",
        heading: i18n.t("commandMenu.groups.actions"),
        items: actionItems(host, ofModules, go),
      },
      { id: "pages", heading: i18n.t("commandMenu.groups.pages"), items: pageItems(host, ofModules, go) },
      { id: "account", heading: i18n.t("commandMenu.groups.account"), items: accountItems(host, go) },
      ...results.map((found) => resultGroup(found, i18n, go)),
    ],
    isSearching,
  };
}

/** The platform's actions the user may take, then the commands of the modules the user can open. */
function actionItems(
  { i18n, session }: HostContextValue,
  ofModules: ModuleCommands,
  go: Go,
): ICommandMenuItem[] {
  const platform = hostActions
    .filter((action) => session.permissions.includes(action.permission))
    .map((action) => ({
      id: `action:${action.id}`,
      label: action.label(i18n),
      icon: action.icon,
      keywords: wordsOf(action.keywords(i18n)),
      onSelect: go(action.path, { action: action.action }),
    }));
  const modules = ofModules.commands.flatMap(({ key, module, meta }) => {
    if (!ofModules.modules.some((open) => open.slug === module.slug)) return [];
    return [
      {
        id: `command:${key}`,
        label: i18n.pick(meta.label),
        description: module.name,
        icon: meta.icon,
        keywords: meta.keywords === undefined ? [] : wordsOf(i18n.pick(meta.keywords)),
        onSelect: go(
          `/${module.slug}${meta.path}`,
          meta.action === undefined ? undefined : { action: meta.action },
        ),
      },
    ];
  });
  return [...platform, ...modules];
}

/** The pages of the sidebar: the platform's main pages, the modules', then the organization's. */
function pageItems(
  { i18n, session }: HostContextValue,
  ofModules: ModuleCommands,
  go: Go,
): ICommandMenuItem[] {
  const organization = i18n.t("shell.organization");
  const hostItems = (group: "main" | "organization") =>
    hostNavigationOf(group, session.permissions).map((entry) => ({
      id: `page:${entry.id}`,
      label: entry.label(i18n),
      ...(group === "organization" ? { description: organization } : {}),
      icon: entry.icon,
      onSelect: go(entry.path),
    }));
  const modulePages = ofModules.modules.flatMap((module) =>
    ofModules.navigationOf(module.slug).map((entry) => ({
      id: `page:${entry.key}`,
      label: i18n.pick(entry.label),
      description: module.name,
      icon: entry.icon,
      onSelect: go(entry.path),
    })),
  );
  return [...hostItems("main"), ...modulePages, ...hostItems("organization")];
}

/** What the user menu offers: the user's profile, applications and signing out. */
function accountItems({ i18n, signOut }: HostContextValue, go: Go): ICommandMenuItem[] {
  return [
    { id: "account:profile", label: i18n.t("shell.profile"), icon: "user", onSelect: go("/account/profile") },
    {
      id: "account:applications",
      label: i18n.t("shell.myApplications"),
      icon: "app-window",
      onSelect: go("/account/applications"),
    },
    { id: "account:sign-out", label: i18n.t("shell.signOut"), icon: "lock", onSelect: signOut },
  ];
}

/** The objects of one kind the platform found, shown as found. */
function resultGroup({ search, hits }: EntityResults, i18n: HostI18n, go: Go): ICommandMenuGroup {
  return {
    id: search.id,
    heading: search.heading(i18n),
    shouldFilter: false,
    items: hits.map((hit) => ({
      id: `${search.id}:${hit.id}`,
      label: hit.label,
      ...(hit.description === undefined ? {} : { description: hit.description }),
      icon: search.icon,
      onSelect: go(hit.path, hit.search),
    })),
  };
}
