import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IIsEnabled } from "./IIsEnabled.ts";

/** One contribution to one extension point, as `definePlugin` returns it. */
export interface IPlugin<TPoint extends IExtensionPoint = IExtensionPoint> {
  /** The extension point, in the version the plugin was built for. */
  readonly extensionPoint: TPoint;
  /** The small static data, checked against the schema of the extension point by the host. */
  readonly meta: unknown;
  /** Position among the plugins of the extension point, ascending. */
  readonly order: number;
  /** Whether the plugin is active for the current user; active for everyone without it. */
  readonly isEnabled?: IIsEnabled;
  /** Loads the component or the value; only `component` and `value` extension points. */
  readonly load?: () => Promise<unknown>;
}
