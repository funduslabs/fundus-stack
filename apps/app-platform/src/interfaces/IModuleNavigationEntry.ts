import type { ILocalizedText } from "./ILocalizedText.ts";

/** An entry of a module in the navigation, from its plugin of `platform.navigation.items`. */
export interface IModuleNavigationEntry {
  /** The key of the plugin. */
  readonly key: string;
  /** The label of the entry. */
  readonly label: ILocalizedText;
  /** A name of the `@fundusstack/module-sdk/components` icon set. */
  readonly icon: string;
  /** Absolute: `/<slug>` and the plugin's path. */
  readonly path: string;
}
