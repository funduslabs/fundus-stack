import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IIsEnabled } from "./IIsEnabled.ts";
import type { IModuleListener } from "./IModuleListener.ts";
import type { IPlugin } from "./IPlugin.ts";

/**
 * The module configuration: the default export of a module's `./module`, the
 * only thing the host uses of it.
 */
export interface IModule {
  /** Identity of the module; equals the slug of its registration, `x-` for a customer module. */
  readonly slug: string;
  /** Semver of the module, shown to admins. */
  readonly version: string;
  /**
   * Semver range of the platform (`^3.2`) the module supports. The build
   * preset `defineModuleConfig` sets it from the installed module SDK and
   * replaces any value written here; the host rejects a module without it.
   */
  readonly platform?: string;
  /** Whether the module is active for the current user; active for everyone without it. */
  readonly isEnabled?: IIsEnabled;
  /**
   * Whether every page and plugin of the module follows the marks for
   * recordings of the screen (`createFixedText`, `NeverRecord`,
   * `NEVER_RECORDED_PAGE`). Without it, or for a customer module, none of its
   * pages is recorded and its plugins are left out of recordings.
   */
  readonly hasRecordingMarks?: boolean;
  /** The extension points this module offers. */
  readonly extensionPoints?: readonly IExtensionPoint[];
  /** The plugins this module provides. */
  readonly plugins?: readonly IPlugin[];
  /** Events the module reacts to, also while none of its pages is open. */
  readonly listeners?: readonly IModuleListener[];
}
