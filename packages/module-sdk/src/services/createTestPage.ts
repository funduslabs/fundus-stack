import { createPlatformFetch } from "../host/createPlatformFetch.ts";
import type { ICreateTestPlatformArgs } from "../interfaces/ICreateTestPlatformArgs.ts";
import type { IEventBus } from "../interfaces/IEventBus.ts";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";
import type { ITestPlatformContext } from "../interfaces/ITestPlatformContext.ts";
import type { ITestPublishedEvent } from "../interfaces/ITestPublishedEvent.ts";
import type { PlatformToast } from "../interfaces/Platform.ts";
import { SDK_VERSION } from "../constants/SDK_VERSION.ts";
import { createUsageStore } from "../modules/usage/services/createUsageStore.ts";
import { createEventBus } from "./createEventBus.ts";
import { createPreferencesStore } from "./createPreferencesStore.ts";
import { createSupportStore } from "./createSupportStore.ts";
import { createRecordingBus } from "./createRecordingBus.ts";

/**
 * The page of a test platform: the test user in the test tenant, the
 * recordings, the bus, the runtime and the recording `fetch`.
 *
 * @param args The user, the language, the theme, the demo mode, the contact link and `fetch` of the test platform.
 * @param permissions The permissions granted at the start.
 * @returns The page, without the platforms and the registry.
 */
export function createTestPage(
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
  const runtime = createTestRuntime(args, { bus, language, errors });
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

/** The runtime of the test page, with its receiver of usage events. */
function createTestRuntime(
  args: ICreateTestPlatformArgs,
  { bus, language, errors }: Pick<ITestPlatformContext, "bus" | "language" | "errors">,
): IPlatformRuntime {
  const usage = createUsageStore({
    version: args.platformVersion ?? SDK_VERSION,
    onError: (error) => void errors.push(error),
  });
  if (args.usageReceiver !== undefined) usage.addReceiver(args.usageReceiver);
  return Object.freeze<IPlatformRuntime>({
    bus,
    preferences: createPreferencesStore({ language, theme: args.theme ?? "light" }),
    demoMode: args.demoMode ?? { status: "inactive" },
    support: createSupportStore(args.supportUrl),
    usage,
  });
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
