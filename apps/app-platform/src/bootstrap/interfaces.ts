import type { Language, Platform, PlatformPrincipal, PlatformTenant } from "@fundusstack/module-sdk";

/** Who is signed in, in which tenant, with which tenant-wide permissions. */
export interface HostSession {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  /** Effective tenant-wide permissions (`platform.manage_users`, `notes.use`, …). */
  readonly permissions: readonly string[];
  readonly language: Language;
}

/** A module of the tenant, as the platform lists it (`GET /organization/modules`). */
export interface HostModule {
  /** The slug of its registration; its pages are below `/<slug>`. */
  readonly slug: string;
  /** The name of its registration. */
  readonly name: string;
  /** Its place in the list: the registration order, which decides conflicts. */
  readonly position: number;
}

/**
 * How far the host got with a module: `loading` until its configuration
 * arrived and passed the checks, `ready` after that, `unavailable` when it
 * did not arrive within the time limit or failed to load, `defective` when
 * it failed a check of the host.
 */
export type HostModuleStatus = "loading" | "ready" | "unavailable" | "defective";

/** A module of the tenant and how far the host got with it. */
export interface HostModuleState {
  readonly module: HostModule;
  readonly status: HostModuleStatus;
  /** Why a module is unavailable or defective, in English, for the administration. */
  readonly reason?: string;
  /** The module's platform object, which its plugins and pages get; once it is `ready`. */
  readonly platform?: Platform;
}

/** Everything the host knows after it started. */
export interface HostState {
  readonly session: HostSession;
  /** Every module of the tenant in the order of the list, as far as the host got with it. */
  readonly modules: readonly HostModuleState[];
}

/** The parts of the Module Federation runtime the host uses; tests and stories pass a fake. */
export interface FederationRuntime {
  registerRemotes(remotes: { name: string; entry: string }[]): void;
  loadRemote<T>(id: string): Promise<T | null | undefined>;
}

/** The user's session as it changes while the page is open: other permissions update it. */
export interface HostAccess {
  readonly session: () => HostSession;
  readonly subscribe: (listener: () => void) => () => void;
  /** Takes other permissions: `isEnabled` of every module runs again, the pages see them at once. */
  readonly setPermissions: (permissions: readonly string[]) => void;
}
