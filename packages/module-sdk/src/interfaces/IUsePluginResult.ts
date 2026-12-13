import type { IUsedPlugin } from "./IUsedPlugin.ts";

/** A list for an extension point with `isMultiple: true`, otherwise one plugin or `undefined`. */
export type IUsePluginResult<TPoint> = TPoint extends { readonly isMultiple: true }
  ? readonly IUsedPlugin<TPoint>[]
  : IUsedPlugin<TPoint> | undefined;
