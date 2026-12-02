import type { FundusEvent } from "@funduslabs/core";
import { buildPlatform } from "../buildPlatform.ts";
import { matchesEventType } from "../eventTypes.ts";
import { createPlatformFetch } from "../host/createPlatformFetch.ts";
import type { TranslationResource } from "../interfaces/ModuleRoutes.ts";
import type {
  Platform,
  PlatformEventHandler,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "../interfaces/Platform.ts";
import type { Language } from "../languages.ts";

export interface CreateTestPlatformOptions {
  readonly principal?: Partial<PlatformPrincipal>;
  readonly tenant?: Partial<PlatformTenant>;
  readonly product?: { readonly slug?: string; readonly version?: string };
  /** Tenant-wide permissions the principal holds; none by default. */
  readonly permissions?: Iterable<string>;
  /** `en` by default. */
  readonly language?: Language;
  /** The module's resources (`import en from "./locales/en.json"`); none by default. */
  readonly translations?: Readonly<Partial<Record<Language, TranslationResource>>>;
  /**
   * Answers the requests of `platform.fetch`, after the same checks as in the
   * host (relative paths, no credential headers). Without it every request
   * fails with `404`.
   */
  readonly fetch?: (request: Request) => Response | Promise<Response>;
}

/** An event to emit; everything but `type` is filled in for the test tenant. */
export type TestEvent = Partial<FundusEvent> & Pick<FundusEvent, "type">;

export interface TestPlatform {
  readonly platform: Platform;
  /** Delivers an event of the test tenant to every component subscribed with `useEvents`. */
  emit(event: TestEvent): FundusEvent;
  /** Every toast the module showed, in order. */
  readonly toasts: readonly PlatformToast[];
  /** Every request the module sent through `platform.fetch`. */
  readonly requests: readonly Request[];
}

/**
 * A platform object for Vitest and Storybook without the host: a signed-in
 * test user in a test tenant, the module's translations, recorded toasts and
 * requests, and `emit` for realtime events.
 */
export function createTestPlatform(options: CreateTestPlatformOptions = {}): TestPlatform {
  const tenant = { id: "ten_test", name: "Test organization", ...options.tenant };
  const handlers = new Map<PlatformEventHandler, string>();
  const toasts: PlatformToast[] = [];
  const requests: Request[] = [];
  const answer = options.fetch ?? (() => new Response(null, { status: 404 }));
  const language = options.language ?? "en";
  const platform = buildPlatform({
    principal: { id: "usr_test", type: "user", displayName: "Test User", ...options.principal },
    tenant,
    product: { slug: "sample", version: "1.0.0", ...options.product },
    permissions: options.permissions ?? [],
    language,
    resources: options.translations ?? {},
    subscribe: (type, handler) => {
      handlers.set(handler, type);
      return () => handlers.delete(handler);
    },
    toast: (toast) => toasts.push(toast),
    fetch: createPlatformFetch({
      language,
      send: async (request) => {
        requests.push(request.clone());
        return answer(request);
      },
    }),
  });
  return {
    platform,
    emit(input) {
      const event: FundusEvent = {
        id: `evt_test_${crypto.randomUUID()}`,
        source: `fundus-${platform.product.slug}`,
        tenantId: tenant.id,
        actor: { type: "system", id: "test" },
        occurredAt: new Date().toISOString(),
        data: {},
        ...input,
      };
      // Like the host's stream: events of another tenant never reach the module.
      if (event.tenantId !== tenant.id) return event;
      for (const [handler, type] of Array.from(handlers)) {
        if (matchesEventType(type, event.type)) handler(event);
      }
      return event;
    },
    toasts,
    requests,
  };
}
