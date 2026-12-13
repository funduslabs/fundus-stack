import type { ComponentType } from "react";
import type { IMetaOutputOf } from "./IMetaOutputOf.ts";
import type { IPluginModule } from "./IPluginModule.ts";
import type { IPropsOf } from "./IPropsOf.ts";
import type { IValueOf } from "./IValueOf.ts";

/** What every plugin in the result of `usePlugin` has. */
interface IUsedPluginBase<TMeta> {
  /** Unique among the plugins: the `key` to render it with. */
  readonly key: string;
  /** The module the plugin comes from. */
  readonly module: IPluginModule;
  /** The `meta` of the plugin, validated by its schema. */
  readonly meta: TMeta;
}

/** What a plugin provides in the result of `usePlugin`, by the kind of its extension point. */
type IUsedPluginKind<TPoint> = TPoint extends { readonly kind: "component" }
  ? {
      /** Ready to render: lazy, in an error boundary and the platform context of its module. */
      readonly Component: ComponentType<IPropsOf<TPoint>>;
    }
  : TPoint extends { readonly kind: "value" }
    ? {
        /** Loads the value; the caller handles its rejection. */
        readonly load: () => Promise<IValueOf<TPoint>>;
      }
    : unknown;

/** One plugin of `TPoint` as `usePlugin` returns it. */
export type IUsedPlugin<TPoint> = IUsedPluginBase<IMetaOutputOf<TPoint>> & IUsedPluginKind<TPoint>;
