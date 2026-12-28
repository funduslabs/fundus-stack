import type { IUsePluginResult, platformCommands } from "@fundusstack/module-sdk";
import type { IHostModule } from "./IHostModule.ts";
import type { IHostNavigationEntry } from "./IHostNavigationEntry.ts";
import type { IModuleNavigationEntry } from "./IModuleNavigationEntry.ts";
import type { ISettingsSubPage } from "./ISettingsSubPage.ts";

/** The modules the user can open, their navigation and their enabled plugins of `platform.command-menu.commands`. */
export interface IModuleCommands {
  /** The modules the user can open. */
  readonly modules: readonly IHostModule[];
  /** The navigation of a module by its slug. */
  readonly navigationOf: (slug: string) => readonly IModuleNavigationEntry[];
  /** The enabled plugins of `platform.command-menu.commands`. */
  readonly commands: IUsePluginResult<typeof platformCommands>;
  /** The organization's pages, those of modules among them. */
  readonly organizationPages: readonly IHostNavigationEntry[];
  /** The sections of the organization's settings. */
  readonly organizationSettings: readonly ISettingsSubPage[];
  /** The pages with the settings of one product for the whole organization. */
  readonly productSettings: readonly ISettingsSubPage[];
}
