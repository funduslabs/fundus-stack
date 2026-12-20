import type { IPluginProblemKind } from "@fundusstack/module-sdk/host";

/** A warning of the administration of modules, from the host's checks on this page. */
export interface IModuleWarning {
  /** A stable key of the warning. */
  readonly key: string;
  /** What the warning means; `module_unavailable` a module that could not be loaded. */
  readonly kind: IPluginProblemKind | "module_unavailable";
  /** The names of the modules concerned. */
  readonly modules: readonly string[];
  /** The extension point concerned, if any. */
  readonly extensionPoint?: string;
  /** Why, in English, as the host found it. */
  readonly reason: string;
}
