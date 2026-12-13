import type { ComponentType } from "react";

/** What the host shows in the place of a `component` plugin while it loads and after it failed. */
export interface IPluginFallbacks {
  /** Shown while the code of the plugin loads. */
  readonly Loading: ComponentType;
  /** Shown instead of a plugin that failed to load or crashed. */
  readonly Failed: ComponentType;
}
