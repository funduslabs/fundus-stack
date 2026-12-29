import type { Language } from "../languages.ts";
import type { IDemoModeState } from "./IDemoModeState.ts";
import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { ITheme } from "./ITheme.ts";
import type { IUsageReceiver } from "../modules/usage/interfaces/IUsageReceiver.ts";
import type { PlatformModule, PlatformPrincipal, PlatformTenant } from "./Platform.ts";

/** The arguments of `createTestPlatform`. */
export interface ICreateTestPlatformArgs {
  /** The signed-in user; `usr_test`, "Test User" by default. */
  readonly principal?: Partial<PlatformPrincipal>;
  /** The tenant; `ten_test`, "Test organization" by default. */
  readonly tenant?: Partial<PlatformTenant>;
  /** The module of `platform`, the one under test; `sample` by default. */
  readonly module?: Partial<PlatformModule>;
  /** Tenant-wide permissions the principal holds; none by default. `setPermissions` changes them. */
  readonly permissions?: Iterable<string>;
  /** `en` by default. */
  readonly language?: Language;
  /** `light` by default. */
  readonly theme?: ITheme;
  /**
   * The demo mode of the tenant: `inactive` by default, `active` with the
   * features that are off (`<slug>.<name>`), or `unknown`.
   */
  readonly demoMode?: IDemoModeState;
  /**
   * The contact link of the installation, which `SupportButton` opens while no
   * registered module has a plugin of `platformSupport`; none by default, so
   * the button renders nothing.
   */
  readonly supportUrl?: string;
  /**
   * Answers the requests of `platform.fetch`, after the same checks as in the
   * host (relative paths, no credential headers). Without it, requests go to
   * the global `fetch`, for MSW.
   */
  readonly fetch?: (request: Request) => Response | Promise<Response>;
  /**
   * Gets the usage events, for example `createFakeUsageReceiver()`; none by
   * default. Plugins of `platformUsageReceivers` of registered modules get them too.
   */
  readonly usageReceiver?: IUsageReceiver;
  /** The version of the fake platform, checked against the `platform` range of every registered module; the module SDK's by default. */
  readonly platformVersion?: string;
  /**
   * Extension points of owners that are not registered, offered as if they
   * were: those of a contracts package a module has plugins for. The host's
   * are always offered.
   */
  readonly extensionPoints?: readonly IExtensionPoint[];
}
