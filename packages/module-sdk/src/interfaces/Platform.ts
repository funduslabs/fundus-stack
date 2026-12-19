/** The signed-in user: no email address, no token. */
export interface PlatformPrincipal {
  /** The stable identifier of the user. */
  readonly id: string;
  /** The kind of principal; always a user. */
  readonly type: "user";
  /** The name to show for the user in the UI. */
  readonly displayName: string;
}

/** The current tenant. */
export interface PlatformTenant {
  /** The stable identifier of the tenant. */
  readonly id: string;
  /** The name to show for the tenant in the UI. */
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
 * things; the service enforces every permission.
 */
export interface PlatformPermissions {
  /** `has("mcp-gateway.approve_servers")`. */
  has(permission: string): boolean;
}

/**
 * `fetch` bound to the tenant origin: relative paths (or URLs of the page's
 * own origin) only, with the session cookie and
 * `traceparent`; redirects are refused and error answers are thrown as
 * `FundusError`. It also takes the `Request` objects of
 * `@fundusstack/platform-sdk` (`moduleFetch(usePlatform().fetch)`).
 */
export type PlatformFetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

/** How a toast looks. */
export type ToastTone = "neutral" | "info" | "success" | "warning" | "danger";

/** Transient feedback in the host's toaster. */
export interface PlatformToast {
  /** The headline of the toast. */
  readonly title: string;
  /** A second line with more detail; absent for a toast with a title only. */
  readonly description?: string;
  /** How the toast looks; `neutral` when absent. */
  readonly tone?: ToastTone;
}

/**
 * Notifications of the module. Only toasts: persistent notifications come
 * from the manifest's templates.
 */
export interface PlatformNotifications {
  /** Shows a toast in the host's toaster. */
  toast(toast: PlatformToast): void;
}

/**
 * What a module gets from the platform: from `usePlatform()`
 * in components, as `context.platform` in loaders and as the second
 * argument of a listener's handler. The language and the theme are read with
 * `useLanguage()` and `useTheme()`, the event bus with `usePublish()` and
 * `useEvent()`. Members are only added in platform minor versions.
 */
export interface Platform {
  /** The signed-in user. */
  readonly principal: PlatformPrincipal;
  /** The tenant the user works in. */
  readonly tenant: PlatformTenant;
  /** The module that holds this platform object. */
  readonly module: PlatformModule;
  /** The tenant-wide permissions of the user. */
  readonly permissions: PlatformPermissions;
  /** The `fetch` for the platform's API, bound to the tenant origin. */
  readonly fetch: PlatformFetch;
  /** Toasts in the host's toaster. */
  readonly notifications: PlatformNotifications;
}
