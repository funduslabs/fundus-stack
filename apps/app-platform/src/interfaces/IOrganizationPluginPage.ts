import type { platformOrganizationPages, IUsedPlugin } from "@fundusstack/module-sdk";
import type { IHostNavigationCount } from "./IHostNavigationCount.ts";
import type { ILocalizedText } from "./ILocalizedText.ts";

/** A page of a module among the organization's pages, from its plugin of `platform.organization.pages`. */
export interface IOrganizationPluginPage {
  /** The key of the plugin. */
  readonly key: string;
  /** The label of its entry. */
  readonly label: ILocalizedText;
  /** A name of the `@fundusstack/module-sdk/components` icon set. */
  readonly icon: string;
  /** Absolute: `/organization` and the plugin's path. */
  readonly path: string;
  /** What the sidebar counts at the entry; no number without it. */
  readonly count: IHostNavigationCount | undefined;
  /** The page. */
  readonly Component: IUsedPlugin<typeof platformOrganizationPages>["Component"];
}
