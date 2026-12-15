import { buildPlatform } from "../buildPlatform.ts";
import { matchesEventType } from "../eventTypes.ts";
import { createPlatformFetch } from "../host/createPlatformFetch.ts";
import type { IEvent } from "../interfaces/IEvent.ts";
import type { IPayloadOf } from "../interfaces/IPayloadOf.ts";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";
import type { ITheme } from "../interfaces/ITheme.ts";
import type {
  Platform,
  PlatformModule,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "../interfaces/Platform.ts";
import type { Language } from "../languages.ts";
import { createPlatformRuntime } from "../services/createPlatformRuntime.ts";

export interface CreateTestPlatformOptions {
  readonly principal?: Partial<PlatformPrincipal>;
  readonly tenant?: Partial<PlatformTenant>;
  /** The calling module; `sample` by default. */
  readonly module?: Partial<PlatformModule>;
  /** Tenant-wide permissions the principal holds; none by default. */
  readonly permissions?: Iterable<string>;
  /** `en` by default. */
  readonly language?: Language;
  /** `light` by default. */
  readonly theme?: ITheme;
  /**
   * Answers the requests of `platform.fetch`, after the same checks as in the
   * host (relative paths, no credential headers). Without it, requests go to
   * the global `fetch`, for MSW.
   */
  readonly fetch?: (request: Request) => Response | Promise<Response>;
}

/** A server event to emit; everything but `type` is filled in for the test tenant. */
export type TestEvent = Partial<IServerEventEnvelope> & Pick<IServerEventEnvelope, "type">;

export interface TestPlatform {
  readonly platform: Platform;
  /** The event bus and the preferences that `TestPlatformProvider` provides. */
  readonly runtime: IPlatformRuntime;
  /** Delivers a server event of the test tenant to every receiver, like the realtime channel. */
  emit(event: TestEvent): IServerEventEnvelope;
  /** Publishes a browser event as its owner, like another module would. */
  publish<TEvent extends IEvent>(event: TEvent, payload: IPayloadOf<TEvent>): void;
  /** Changes the language; `useLanguage()` renders again. */
  setLanguage(language: Language): void;
  /** Changes the theme; `useTheme()` renders again. */
  setTheme(theme: ITheme): void;
  /** Every toast the module showed, in order. */
  readonly toasts: readonly PlatformToast[];
  /** Every request the module sent through `platform.fetch`. */
  readonly requests: readonly Request[];
  /** Every error of an event handler or a listener's `load`, which the host would log. */
  readonly errors: readonly unknown[];
}

/**
 * A platform object for Vitest and Storybook without the host: a signed-in
 * test user in a test tenant, a real event bus with `emit` for server
 * events, the language and theme, and recorded toasts and requests.
 */
export function createTestPlatform(options: CreateTestPlatformOptions = {}): TestPlatform {
  const tenant = { id: "ten_test", name: "Test organization", ...options.tenant };
  const servers = new Map<(event: IServerEventEnvelope) => void, string>();
  const toasts: PlatformToast[] = [];
  const requests: Request[] = [];
  const errors: unknown[] = [];
  const language = options.language ?? "en";
  const runtime = createPlatformRuntime({
    language,
    theme: options.theme ?? "light",
    server: {
      subscribe(type, handler) {
        servers.set(handler, type);
        return () => void servers.delete(handler);
      },
    },
    onError: (error) => void errors.push(error),
  });
  const answer = options.fetch;
  const platform = buildPlatform({
    principal: { id: "usr_test", type: "user", displayName: "Test User", ...options.principal },
    tenant,
    module: { slug: "sample", name: "Sample", version: "1.0.0", ...options.module },
    permissions: options.permissions ?? [],
    language,
    toast: (toast) => toasts.push(toast),
    fetch: createPlatformFetch({
      language,
      send: async (request) => {
        requests.push(request.clone());
        return answer === undefined ? fetch(request) : answer(request);
      },
    }),
  });
  return {
    platform,
    runtime,
    emit(input) {
      const event: IServerEventEnvelope = {
        id: `evt_test_${crypto.randomUUID()}`,
        tenantId: tenant.id,
        occurredAt: new Date().toISOString(),
        data: {},
        ...input,
      };
      // Like the host's stream: events of another tenant never reach the module.
      if (event.tenantId !== tenant.id) return event;
      for (const [handler, type] of Array.from(servers)) {
        if (matchesEventType(type, event.type)) handler(event);
      }
      return event;
    },
    publish(event, payload) {
      const result = runtime.bus.publish(event.id.slice(0, event.id.indexOf(".")), event, payload);
      if (!result.isOk) throw new Error(result.error.detail);
    },
    setLanguage: (next) => runtime.preferences.set({ language: next }),
    setTheme: (theme) => runtime.preferences.set({ theme }),
    toasts,
    requests,
    errors,
  };
}
