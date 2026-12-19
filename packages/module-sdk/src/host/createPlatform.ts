import { buildPlatform } from "../buildPlatform.ts";
import type {
  Platform,
  PlatformFetch,
  PlatformModule,
  PlatformPermissions,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "../interfaces/Platform.ts";
import type { Language } from "../languages.ts";

/** What `createPlatform` builds a module's platform object from. */
export interface CreatePlatformInput {
  /** The signed-in user; only its contract members are copied. */
  readonly principal: PlatformPrincipal;
  /** The current tenant; only its contract members are copied. */
  readonly tenant: PlatformTenant;
  /** The module: the slug and name of its registration and its version; `platform` for the host's own pages. */
  readonly module: PlatformModule;
  /**
   * The tenant-wide permissions the principal holds (`mcp-gateway.use`, …), copied;
   * or a `PlatformPermissions` that `permissions.has` asks every time, so the
   * platform object follows a change of the user's permissions.
   */
  readonly permissions: Iterable<string> | PlatformPermissions;
  /** Shows a toast in the host's toaster. */
  readonly toast: (toast: PlatformToast) => void;
  /** The language of the messages of the default `fetch`; `en` by default. */
  readonly language?: Language;
  /** Default: `createPlatformFetch({ language })`. */
  readonly fetch?: PlatformFetch;
}

/**
 * The platform object of one module: it copies only the
 * members of the contract, so nothing else the host knows (an email
 * address, a token) reaches the module. The event bus, the language and the
 * theme are shared by every module of the page, in `createPlatformRuntime`.
 *
 * @param input - The user, tenant, module, permissions, toast function and optional language and `fetch`.
 * @returns A frozen platform object; throws `invalid_config` for a bad module slug or language.
 */
export function createPlatform(input: CreatePlatformInput): Platform {
  return buildPlatform(input);
}
