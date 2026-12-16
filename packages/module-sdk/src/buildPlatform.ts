import { FundusError } from "@fundusstack/core";
import { createPlatformFetch } from "./host/createPlatformFetch.ts";
import type {
  Platform,
  PlatformFetch,
  PlatformModule,
  PlatformPermissions,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "./interfaces/Platform.ts";
import { isLanguage, type Language } from "./languages.ts";

/** A slug of ADR G-0016 §1; `platform` is the host's own. */
const SLUG = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

export interface BuildPlatformInput {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  readonly module: PlatformModule;
  /** The tenant-wide permissions, copied; or a `PlatformPermissions` the platform object asks on every `has`. */
  readonly permissions: Iterable<string> | PlatformPermissions;
  readonly toast: (toast: PlatformToast) => void;
  /** The language of the messages of the default `fetch`; `en` by default. */
  readonly language?: Language;
  readonly fetch?: PlatformFetch;
}

/**
 * A frozen platform object with only the members of the contract, so
 * nothing else the caller knows (an email address, a token) reaches the
 * module. Shared by the host's `createPlatform` and the test platform.
 */
export function buildPlatform(input: BuildPlatformInput): Platform {
  const { slug, name, version } = input.module;
  if (typeof slug !== "string" || !SLUG.test(slug)) {
    throw new FundusError("invalid_config", `${JSON.stringify(slug)} is not a module slug.`);
  }
  const language = input.language ?? "en";
  if (!isLanguage(language)) {
    throw new FundusError("invalid_config", `The platform does not speak ${JSON.stringify(language)}.`);
  }
  const has = hasOf(input.permissions);
  const { toast } = input;
  return Object.freeze({
    principal: Object.freeze({
      id: input.principal.id,
      type: input.principal.type,
      displayName: input.principal.displayName,
    }),
    tenant: Object.freeze({ id: input.tenant.id, name: input.tenant.name }),
    module: Object.freeze({ slug, name, version }),
    permissions: Object.freeze({ has: (permission: string) => has(permission) }),
    fetch: input.fetch ?? createPlatformFetch({ language }),
    notifications: Object.freeze({
      toast: ({ title, description, tone }: PlatformToast) =>
        toast({ title, ...(description === undefined ? {} : { description }), tone: tone ?? "neutral" }),
    }),
  });
}

/** Whether a permission is held: asked of a `PlatformPermissions`, else looked up in a copy of the list. */
function hasOf(permissions: Iterable<string> | PlatformPermissions): (permission: string) => boolean {
  if (isPlatformPermissions(permissions)) return (permission) => permissions.has(permission);
  const granted = new Set(permissions);
  return (permission) => granted.has(permission);
}

/** Whether `permissions` answers `has` itself; anything iterable, a `Set` included, is a list to copy. */
function isPlatformPermissions(
  permissions: Iterable<string> | PlatformPermissions,
): permissions is PlatformPermissions {
  return !(Symbol.iterator in permissions);
}
