import type { FundusEvent } from "@funduslabs/core";
import type { Language } from "../languages.ts";

/** The signed-in user (ADR G-0016 §4): no email address, no token. */
export interface PlatformPrincipal {
  readonly id: string;
  readonly type: "user";
  readonly displayName: string;
}

/** The current tenant. */
export interface PlatformTenant {
  readonly id: string;
  readonly name: string;
}

/** The product the calling module belongs to. */
export interface PlatformProduct {
  /** `mcp-gateway`: URLs, i18n namespace, slot names. */
  readonly slug: string;
  /** `mcp_gateway`: permissions, SpiceDB definitions, remote name. */
  readonly namespace: string;
  /** Version of the product release, as in its manifest. */
  readonly version: string;
}

/**
 * Tenant-wide permissions of the principal. Checks in the UI only hide
 * things; the service enforces every permission (ADR G-0011 §7).
 */
export interface PlatformPermissions {
  /** `has("mcp_gateway.approve_servers")`. */
  has(permission: string): boolean;
}

/**
 * `fetch` bound to the tenant origin: relative paths (or URLs of the page's
 * own origin) only, with the session cookie, a request id and
 * `traceparent`; redirects are refused and error answers are thrown as
 * `FundusError`. It also takes the `Request` objects of
 * `@funduslabs/platform-sdk` (`moduleFetch(usePlatform().fetch)`).
 */
export type PlatformFetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

/** Handles one realtime event. */
export type PlatformEventHandler = (event: FundusEvent) => void;

/**
 * Subscribes the calling component to the realtime channel for one event type
 * (`mcp_gateway.server_approved`) or a `<event_prefix>.*` wildcard while it
 * is mounted. The channel may miss events: refetch through the API.
 */
export type UseEvents = (type: string, handler: PlatformEventHandler) => void;

/** How a toast looks. */
export type ToastTone = "neutral" | "info" | "success" | "warning" | "danger";

/** Transient feedback in the host's toaster. */
export interface PlatformToast {
  readonly title: string;
  readonly description?: string;
  readonly tone?: ToastTone;
}

/**
 * Notifications of the module. Only toasts: persistent notifications come
 * from the manifest's templates (ADR G-0016 §6.2).
 */
export interface PlatformNotifications {
  toast(toast: PlatformToast): void;
}

/** Interpolation values of a translation. */
export type TranslationValues = Readonly<Record<string, string | number>>;

/** A translated text of the module's own i18n namespace. */
export type TranslateFunction = (key: string, values?: TranslationValues) => string;

/** A date, as a `Date`, epoch milliseconds or an ISO 8601 string. */
export type DateInput = Date | number | string;

/** Translations and formatters in the language of the user. */
export interface PlatformI18n {
  /** `t` bound to the product's i18n namespace (its slug). */
  readonly t: TranslateFunction;
  readonly language: Language;
  formatDate(value: DateInput, options?: Intl.DateTimeFormatOptions): string;
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string;
  /** "3 minutes ago", "in 2 days", relative to `now` (default: the current time). */
  formatRelativeTime(value: DateInput, now?: DateInput): string;
}

/**
 * What a module gets from the platform (ADR G-0016 §4): from `usePlatform()`
 * in components and as `context.platform` in loaders. Members are only added
 * in platform minor versions.
 */
export interface Platform {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  readonly product: PlatformProduct;
  readonly permissions: PlatformPermissions;
  readonly fetch: PlatformFetch;
  readonly useEvents: UseEvents;
  readonly notifications: PlatformNotifications;
  readonly i18n: PlatformI18n;
}
