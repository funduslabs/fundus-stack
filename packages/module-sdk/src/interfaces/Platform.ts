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

/** The module that calls the platform. */
export interface PlatformModule {
  /** `mcp-gateway`: the slug of its registration, `x-` for a customer module. */
  readonly slug: string;
  /** The name of its registration. */
  readonly name: string;
  /** Semver of the module. */
  readonly version: string;
}

/**
 * Tenant-wide permissions of the principal. Checks in the UI only hide
 * things; the service enforces every permission (ADR G-0011 §7).
 */
export interface PlatformPermissions {
  /** `has("mcp-gateway.approve_servers")`. */
  has(permission: string): boolean;
}

/**
 * `fetch` bound to the tenant origin: relative paths (or URLs of the page's
 * own origin) only, with the session cookie, a request id and
 * `traceparent`; redirects are refused and error answers are thrown as
 * `FundusError`. It also takes the `Request` objects of
 * `@fundusstack/platform-sdk` (`moduleFetch(usePlatform().fetch)`).
 */
export type PlatformFetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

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

/**
 * What a module gets from the platform (ADR G-0016 §4): from `usePlatform()`
 * in components, as `context.platform` in loaders and as the second
 * argument of a listener's handler. The language and the theme are read with
 * `useLanguage()` and `useTheme()`, the event bus with `usePublish()` and
 * `useEvent()`. Members are only added in platform minor versions.
 */
export interface Platform {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  readonly module: PlatformModule;
  readonly permissions: PlatformPermissions;
  readonly fetch: PlatformFetch;
  readonly notifications: PlatformNotifications;
}
