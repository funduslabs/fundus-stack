import type { IPluginProblemKind } from "./IPluginProblemKind.ts";

/** A failed check of the host, which the administration shows as a warning. */
export interface IPluginProblem {
  /** What the failure means. */
  readonly kind: IPluginProblemKind;
  /** The slugs of the modules concerned; for `first_plugin_used` the module whose plugin is used first. */
  readonly modules: readonly string[];
  /** The extension point concerned, unless the whole module is defective. */
  readonly extensionPoint?: { readonly id: string; readonly version: number };
  /** Why, in English. */
  readonly reason: string;
}
