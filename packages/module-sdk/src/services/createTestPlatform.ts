import { buildPlatform } from "../buildPlatform.ts";
import { PLATFORM_EXTENSION_POINTS } from "../constants/PLATFORM_EXTENSION_POINTS.ts";
import { SDK_VERSION } from "../constants/SDK_VERSION.ts";
import { matchesEventType } from "../eventTypes.ts";
import { createPlatformFetch } from "../host/createPlatformFetch.ts";
import type { ICreateTestPlatformArgs } from "../interfaces/ICreateTestPlatformArgs.ts";
import type { IEventBus } from "../interfaces/IEventBus.ts";
import type { IRegisterModuleArgs } from "../interfaces/IRegisterModuleArgs.ts";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";
import type { ITestEvent } from "../interfaces/ITestEvent.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import type { ITestPlatformContext } from "../interfaces/ITestPlatformContext.ts";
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
  let permissions: readonly string[] = Object.freeze([...new Set(args.permissions ?? [])]);
  const context = createTestPlatformContext(args, permissions);
  let registered = 0;
  return {
    platform: context.platform,
    runtime: context.runtime,
    registry: context.registry,
    register(module, registration = {}) {
      const slug = String(fieldOfModule(module, "slug"));
      const position = registration.position ?? registered;
      registered = Math.max(registered, position + 1);
      return registerTestModule(context, module, { slug, name: registration.name ?? slug, position });
    },
    platformOf: (slug) => context.platforms.get(slug),
    get permissions() {
      return permissions;
    },
    setPermissions(next) {
      permissions = Object.freeze([...new Set(next)]);
      applyPermissions(context, permissions);
    },
    subscribe(listener) {
      context.listeners.add(listener);
      return () => void context.listeners.delete(listener);
    },
    emit: (input) => emitServerEvent(context, input),
    publish(event, payload, publisher = event.id.slice(0, event.id.indexOf("."))) {
      const result = context.bus.publish(publisher, event, payload);
      if (!result.isOk) throw new Error(result.error.detail);
    },
    published: context.published,
    setLanguage: (next) => context.runtime.preferences.set({ language: next }),
    setTheme: (theme) => context.runtime.preferences.set({ theme }),
    toasts: context.toasts,
    requests: context.requests,
    errors: context.errors,
  };
}

/** The page of the test platform, the platform of the module under test and the registry. */
function createTestPlatformContext(
  args: ICreateTestPlatformArgs,
  permissions: readonly string[],
): ITestPlatformContext {
  const page = createTestPage(args, permissions);
  const { principal, tenant, bus } = page;
  const platform = testPlatformOf(page, {
    slug: "sample",
    name: "Sample",
    version: "1.0.0",
    ...args.module,
  });
  const platformVersion = args.platformVersion ?? SDK_VERSION;
  const registry = createPluginRegistry({
    platformVersion,
    context: { principal, tenant, permissions },
    extensionPoints: [...PLATFORM_EXTENSION_POINTS, ...(args.extensionPoints ?? [])],
    bus,
  });
  const platforms = new Map<string, Platform>([[platform.module.slug, platform]]);
  return { ...page, platform, platforms, platformVersion, registry, listeners: new Set() };
}

/** The test user in the test tenant, the recordings, the bus, the runtime and the recording `fetch`. */
function createTestPage(
  args: ICreateTestPlatformArgs,
  permissions: readonly string[],
): Omit<ITestPlatformContext, "platform" | "platforms" | "platformVersion" | "registry" | "listeners"> {
  const principal = { id: "usr_test", type: "user" as const, displayName: "Test User", ...args.principal };
  const tenant = { id: "ten_test", name: "Test organization", ...args.tenant };
  const language = args.language ?? "en";
  const servers = new Map<(event: IServerEventEnvelope) => void, string>();
  const errors: unknown[] = [];
  const published: ITestPublishedEvent[] = [];
  const bus = createTestBus({ servers, errors, published });
  const runtime = Object.freeze({
    bus,
    preferences: createPreferencesStore({ language, theme: args.theme ?? "light" }),
  });
  const requests: Request[] = [];
  const fetch = createPlatformFetch({ language, send: recordingSend(requests, args.fetch) });
  const toasts: PlatformToast[] = [];
  const granted = new Set(permissions);
  return {
    principal,
    tenant,
    language,
    servers,
    errors,
    published,
    bus,
    runtime,
    requests,
    fetch,
    toasts,
    granted,
  };
}

/** A real event bus whose server events the test emits, which records published events and errors of handlers. */
function createTestBus({
  servers,
  errors,
  published,
}: Pick<ITestPlatformContext, "servers" | "errors" | "published">): IEventBus {
  const onError = (error: unknown) => void errors.push(error);
  return createRecordingBus(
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
}

/** Sends a request with `answer`, or with the page's `fetch` without it, and records a copy. */
function recordingSend(
  requests: Request[],
  answer: ICreateTestPlatformArgs["fetch"],
): (request: Request) => Promise<Response> {
  return async (request) => {
    requests.push(request.clone());
    return answer === undefined ? globalThis.fetch(request) : answer(request);
  };
}

/** The platform of a module; unlike the host's, its permissions follow `setPermissions`. */
function testPlatformOf(
  context: Pick<ITestPlatformContext, "principal" | "tenant" | "language" | "fetch" | "toasts" | "granted">,
  module: PlatformModule,
): Platform {
  const { principal, tenant, language, fetch, toasts, granted } = context;
  const built = buildPlatform({
    principal,
    tenant,
    module,
    permissions: [],
    language,
    fetch,
    toast: (toast) => toasts.push(toast),
  });
  return Object.freeze({
    ...built,
    permissions: Object.freeze({ has: (permission: string) => granted.has(permission) }),
  });
}

/** Registers a module with a platform of its own, as the host does. */
function registerTestModule(
  context: ITestPlatformContext,
  module: unknown,
  registration: Pick<IRegisterModuleArgs, "slug" | "name" | "position">,
): ReturnType<ITestPlatform["register"]> {
  const { slug, name } = registration;
  let modulePlatform = context.platform;
  try {
    modulePlatform = testPlatformOf(context, {
      slug,
      name,
      version: String(fieldOfModule(module, "version")),
    });
  } catch {
    // An invalid slug: the registry refuses the module with its reason.
  }
  context.platforms.set(slug, modulePlatform);
  return context.registry.register({
    ...registration,
    module: withPlatformRange(module, context.platformVersion),
    platform: modulePlatform,
  });
}

/** Grants `permissions`, runs `isEnabled` again and tells every listener. */
function applyPermissions(context: ITestPlatformContext, permissions: readonly string[]): void {
  const { principal, tenant, granted, registry, listeners } = context;
  granted.clear();
  for (const permission of permissions) granted.add(permission);
  registry.setContext({ principal, tenant, permissions });
  for (const listener of Array.from(listeners)) listener();
}

/** Emits a server event to the handlers of its type, like the host's stream: only of the test tenant. */
function emitServerEvent(
  { tenant, servers }: Pick<ITestPlatformContext, "tenant" | "servers">,
  input: ITestEvent,
): IServerEventEnvelope {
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
}
