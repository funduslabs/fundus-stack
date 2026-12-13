import type { IStandardSchema } from "./IStandardSchema.ts";
import type { IType } from "./IType.ts";

/** The fields every extension point has. */
interface IExtensionPointBase {
  /** Starts with the slug of the owner, `platform` for the host: `mcp-gateway.server.tabs`. */
  readonly id: string;
  /** Whole number, raised by every breaking change of `meta`, `props`, `value`, `kind` or `isMultiple`. */
  readonly version: number;
  /** Whether several plugins are used at once, or exactly one. */
  readonly isMultiple: boolean;
  /** What the extension point is for. */
  readonly description: string;
}

/** An extension point whose plugins provide a React component. */
interface IComponentExtensionPoint extends IExtensionPointBase {
  /** Plugins provide `load` with a React component. */
  readonly kind: "component";
  /** Schema of the small static data of a plugin. */
  readonly meta?: IStandardSchema;
  /** Type of the props the owner passes, `type<{ serverId: string }>()`. */
  readonly props?: IType<object>;
}

/** An extension point whose plugins provide a function or an object. */
interface IValueExtensionPoint extends IExtensionPointBase {
  /** Plugins provide `load` with a function or an object. */
  readonly kind: "value";
  /** Schema of the small static data of a plugin. */
  readonly meta?: IStandardSchema;
  /** Type of what `load` returns, `type<ExportFormat>()`. */
  readonly value: IType<unknown>;
}

/** An extension point whose plugins provide only their `meta`. */
interface IMetaExtensionPoint extends IExtensionPointBase {
  /** Plugins provide only `meta`. */
  readonly kind: "meta";
  /** Schema of the data of a plugin. */
  readonly meta: IStandardSchema;
}

/**
 * A documented place where the host or a module accepts plugins, as
 * `defineExtensionPoint` takes and returns it.
 */
export type IExtensionPoint = IComponentExtensionPoint | IValueExtensionPoint | IMetaExtensionPoint;
