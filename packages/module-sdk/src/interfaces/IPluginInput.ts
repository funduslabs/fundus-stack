import type { ComponentType } from "react";
import type { IIsEnabled } from "./IIsEnabled.ts";
import type { IMetaInputOf } from "./IMetaInputOf.ts";
import type { IPropsOf } from "./IPropsOf.ts";
import type { IStandardSchema } from "./IStandardSchema.ts";
import type { IValueOf } from "./IValueOf.ts";

/** What every plugin may set. */
interface IPluginOptions {
  /** Position among the plugins of the extension point, ascending; `0` by default. */
  readonly order?: number;
  /** Whether the plugin is active for the current user; active for everyone without it. */
  readonly isEnabled?: IIsEnabled;
}

/** The `meta` of a plugin: required when the extension point has a schema. */
type IPluginMetaInput<TPoint> = TPoint extends { readonly meta: IStandardSchema }
  ? { readonly meta: IMetaInputOf<TPoint> }
  : { readonly meta?: undefined };

/** The `load` of a plugin, by the kind of its extension point. */
type IPluginLoadInput<TPoint> = TPoint extends { readonly kind: "component" }
  ? { readonly load: () => Promise<ComponentType<IPropsOf<TPoint>>> }
  : TPoint extends { readonly kind: "value" }
    ? { readonly load: () => Promise<IValueOf<TPoint>> }
    : { readonly load?: undefined };

/** What `definePlugin` takes for a plugin of `TPoint`, typed from the extension point. */
export type IPluginInput<TPoint> = IPluginOptions & IPluginMetaInput<TPoint> & IPluginLoadInput<TPoint>;
