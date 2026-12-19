import type { Language } from "../languages.ts";
import type { IEventBus } from "./IEventBus.ts";
import type { IPlatformRuntime } from "./IPlatformRuntime.ts";
import type { IPluginRegistry } from "./IPluginRegistry.ts";
import type { IServerEventEnvelope } from "./IServerEventEnvelope.ts";
import type { ITestPublishedEvent } from "./ITestPublishedEvent.ts";
import type {
  Platform,
  PlatformFetch,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "./Platform.ts";

/** What the parts of one `createTestPlatform` share: the test user, the recordings, the bus and the registry. */
export interface ITestPlatformContext {
  /** The test user. */
  readonly principal: PlatformPrincipal;
  /** The test tenant. */
  readonly tenant: PlatformTenant;
  /** The language the platforms are built with. */
  readonly language: Language;
  /** The `fetch` of every platform, which records its requests. */
  readonly fetch: PlatformFetch;
  /** The permissions the user has now; `setPermissions` replaces them. */
  readonly granted: Set<string>;
  /** The handlers of server events by the type they subscribed to. */
  readonly servers: Map<(event: IServerEventEnvelope) => void, string>;
  /** The bus of the runtime, which records published events. */
  readonly bus: IEventBus;
  /** The runtime of the page. */
  readonly runtime: IPlatformRuntime;
  /** The platform of the module under test. */
  readonly platform: Platform;
  /** The platform of every registered module by slug. */
  readonly platforms: Map<string, Platform>;
  /** The version of the platform. */
  readonly platformVersion: string;
  /** The registry of plugins. */
  readonly registry: IPluginRegistry;
  /** Who is told when the permissions change. */
  readonly listeners: Set<() => void>;
  /** The recorded toasts. */
  readonly toasts: PlatformToast[];
  /** The recorded requests. */
  readonly requests: Request[];
  /** The recorded errors of event handlers. */
  readonly errors: unknown[];
  /** The recorded published browser events. */
  readonly published: ITestPublishedEvent[];
}
