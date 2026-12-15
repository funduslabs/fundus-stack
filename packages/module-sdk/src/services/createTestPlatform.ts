import { buildPlatform } from "../buildPlatform.ts";
import { PLATFORM_EXTENSION_POINTS } from "../constants/PLATFORM_EXTENSION_POINTS.ts";
import { SDK_VERSION } from "../constants/SDK_VERSION.ts";
import { matchesEventType } from "../eventTypes.ts";
import { createPlatformFetch } from "../host/createPlatformFetch.ts";
import type { ICreateTestPlatformArgs } from "../interfaces/ICreateTestPlatformArgs.ts";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import type { ITestPublishedEvent } from "../interfaces/ITestPublishedEvent.ts";
import type { Platform, PlatformModule, PlatformToast } from "../interfaces/Platform.ts";
import { createEventBus } from "./createEventBus.ts";
import { fieldOfModule } from "./fieldOfModule.ts";
import { createPluginRegistry } from "./createPluginRegistry.ts";
import { createPreferencesStore } from "./createPreferencesStore.ts";
import { createRecordingBus } from "./createRecordingBus.ts";
import { withPlatformRange } from "./withPlatformRange.ts";

/**
 * A fake platform for Vitest, Storybook and the development host, without
 * the host or a sign-in: a test user in a test tenant with permissions that
 * can change, a real event bus on which the test publishes and observes
 * browser events and emits server events, the language and theme, recorded
 * toasts and requests, and a registry of plugins that checks module
 * configurations as the host does.
 *
 * ```ts
 * const test = createTestPlatform({ permissions: ["mcp-gateway.use"] });
 * await test.register(module);
 * test.setPermissions([]); // isEnabled runs again
 * ```
 * @param args The user, the module under test, the preferences, `fetch` and the offered extension points.
 * @returns The test platform.
 */
export function createTestPlatform(args: ICreateTestPlatformArgs = {}): ITestPlatform {
  const principal = { id: "usr_test", type: "user" as const, displayName: "Test User", ...args.principal };
  const tenant = { id: "ten_test", name: "Test organization", ...args.tenant };
  const language = args.language ?? "en";
  const servers = new Map<(event: IServerEventEnvelope) => void, string>();
  const toasts: PlatformToast[] = [];
  const requests: Request[] = [];
  const errors: unknown[] = [];
  const published: ITestPublishedEvent[] = [];
  const listeners = new Set<() => void>();
  let permissions: readonly string[] = Object.freeze([...new Set(args.permissions ?? [])]);
  let granted = new Set(permissions);
  const onError = (error: unknown) => void errors.push(error);
  const bus = createRecordingBus(
    createEventBus({
      server: {
        subscribe(type, handler) {
          servers.set(handler, type);
          return () => void servers.delete(handler);
        },
      },
      onError,
    }),
    published,
  );
  const runtime = Object.freeze({
    bus,
    preferences: createPreferencesStore({ language, theme: args.theme ?? "light" }),
  });
  const answer = args.fetch;
  const fetch = createPlatformFetch({
    language,
    send: async (request) => {
      requests.push(request.clone());
      return answer === undefined ? globalThis.fetch(request) : answer(request);
    },
  });
  const platformFor = (module: PlatformModule): Platform => {
    const built = buildPlatform({
      principal,
      tenant,
      module,
      permissions: [],
      language,
      fetch,
      toast: (toast) => toasts.push(toast),
    });
    // Unlike the host's, its permissions follow setPermissions.
    return Object.freeze({
      ...built,
      permissions: Object.freeze({ has: (permission: string) => granted.has(permission) }),
    });
  };
  const platform = platformFor({ slug: "sample", name: "Sample", version: "1.0.0", ...args.module });
  const platforms = new Map<string, Platform>([[platform.module.slug, platform]]);
  const platformVersion = args.platformVersion ?? SDK_VERSION;
  const registry = createPluginRegistry({
    platformVersion,
    context: { principal, tenant, permissions },
    extensionPoints: [...PLATFORM_EXTENSION_POINTS, ...(args.extensionPoints ?? [])],
    bus,
  });
  let registered = 0;
  return {
    platform,
    runtime,
    registry,
    register(module, registration = {}) {
      const slug = String(fieldOfModule(module, "slug"));
      const name = registration.name ?? slug;
      const position = registration.position ?? registered;
      registered = Math.max(registered, position + 1);
      let modulePlatform = platform;
      try {
        modulePlatform = platformFor({ slug, name, version: String(fieldOfModule(module, "version")) });
      } catch {
        // An invalid slug: the registry refuses the module with its reason.
      }
      platforms.set(slug, modulePlatform);
      return registry.register({
        module: withPlatformRange(module, platformVersion),
        slug,
        name,
        position,
        platform: modulePlatform,
      });
    },
    platformOf: (slug) => platforms.get(slug),
    get permissions() {
      return permissions;
    },
    setPermissions(next) {
      permissions = Object.freeze([...new Set(next)]);
      granted = new Set(permissions);
      registry.setContext({ principal, tenant, permissions });
      for (const listener of Array.from(listeners)) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    emit(input) {
      const event: IServerEventEnvelope = {
        id: `evt_test_${crypto.randomUUID()}`,
        tenantId: tenant.id,
        occurredAt: new Date().toISOString(),
        data: {},
        ...input,
      };
      // Like the host's stream: events of another tenant never reach a module.
      if (event.tenantId !== tenant.id) return event;
      for (const [handler, type] of Array.from(servers)) {
        if (matchesEventType(type, event.type)) handler(event);
      }
      return event;
    },
    publish(event, payload, publisher = event.id.slice(0, event.id.indexOf("."))) {
      const result = bus.publish(publisher, event, payload);
      if (!result.isOk) throw new Error(result.error.detail);
    },
    published,
    setLanguage: (next) => runtime.preferences.set({ language: next }),
    setTheme: (theme) => runtime.preferences.set({ theme }),
    toasts,
    requests,
    errors,
  };
}
