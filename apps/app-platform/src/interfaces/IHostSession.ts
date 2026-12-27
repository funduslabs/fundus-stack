import type { Language, PlatformPrincipal, PlatformTenant } from "@fundusstack/module-sdk";

/** Who is signed in, in which tenant, with which tenant-wide permissions. */
export interface IHostSession {
  /** The signed-in user. */
  readonly principal: PlatformPrincipal;
  /** The tenant of the session. */
  readonly tenant: PlatformTenant;
  /** Effective tenant-wide permissions (`platform.manage_users`, `notes.use`, …). */
  readonly permissions: readonly string[];
  /** The language of the session. */
  readonly language: Language;
  /** The contact link of the installation, a web page or a `mailto:` address; absent without one. */
  readonly supportUrl?: string | undefined;
}
