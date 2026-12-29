import type { IResult } from "@fundusstack/platform-sdk/core";
import type { Language } from "../languages.ts";
import type { IEvent } from "./IEvent.ts";
import type { IModule } from "./IModule.ts";
import type { IPayloadOf } from "./IPayloadOf.ts";
import type { IPlatformRuntime } from "./IPlatformRuntime.ts";
import type { IPluginProblem } from "./IPluginProblem.ts";
import type { IPluginRegistry } from "./IPluginRegistry.ts";
import type { IServerEventEnvelope } from "./IServerEventEnvelope.ts";
import type { ITestEvent } from "./ITestEvent.ts";
import type { ITestModuleRegistration } from "./ITestModuleRegistration.ts";
import type { ITestPublishedEvent } from "./ITestPublishedEvent.ts";
import type { ITheme } from "./ITheme.ts";
import type { Platform, PlatformToast } from "./Platform.ts";

/** A fake platform for tests, stories and the development host, as `createTestPlatform` returns it. */
export interface ITestPlatform {
  /** The platform object of the module under test. */
  readonly platform: Platform;
  /** The event bus and the preferences that `TestPlatformProvider` provides. */
  readonly runtime: IPlatformRuntime;
  /** The registry of plugins, with the checks of the host, that `TestPlatformProvider` gives `usePlugin`. */
  readonly registry: IPluginRegistry;
  /**
   * Checks a module configuration as the host does and registers its plugins
   * and listeners. A configuration without `platform` gets the range the
   * build preset would set. Like the host, it takes anything: the default
   * export of a module's `./module`, unchecked.
   */
  register(
    module: unknown,
    registration?: ITestModuleRegistration,
  ): Promise<IResult<IModule, IPluginProblem>>;
  /** The platform object of a registered module, or of the module under test; `undefined` for any other slug. */
  platformOf(slug: string): Platform | undefined;
  /** The permissions the principal holds now. */
  readonly permissions: readonly string[];
  /**
   * Changes the permissions: every platform object answers with them, and
   * `isEnabled` of every module and plugin runs again. `TestPlatformProvider`
   * renders its children anew, as the host does on a change of access.
   */
  setPermissions(permissions: Iterable<string>): void;
  /** Calls `listener` whenever the permissions change; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Delivers a server event of the test tenant to every receiver, like the realtime channel. */
  emit(event: ITestEvent): IServerEventEnvelope;
  /** Publishes a browser event as its owner, or as `publisher`, like another module would; throws if the bus refuses it. */
  publish<TEvent extends IEvent>(event: TEvent, payload: IPayloadOf<TEvent>, publisher?: string): void;
  /** Every browser event the bus delivered, in order, whoever published it. */
  readonly published: readonly ITestPublishedEvent[];
  /** Changes the language; `useLanguage()` renders again. */
  setLanguage(language: Language): void;
  /** Changes the theme; `useTheme()` renders again. */
  setTheme(theme: ITheme): void;
  /** Every toast a module showed, in order. */
  readonly toasts: readonly PlatformToast[];
  /** Every request a module sent through `platform.fetch`. */
  readonly requests: readonly Request[];
  /** Every error of an event handler, a listener's `load` or a receiver of usage events, which the host would log. */
  readonly errors: readonly unknown[];
}
