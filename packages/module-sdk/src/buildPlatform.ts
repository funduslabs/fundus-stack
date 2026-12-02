import { FundusError } from "@funduslabs/core";
import { createUseEvents, type SubscribeToEvents } from "./createUseEvents.ts";
import { createModuleI18n } from "./i18n/createModuleI18n.ts";
import { createPlatformFetch } from "./host/createPlatformFetch.ts";
import type { TranslationResource } from "./interfaces/ModuleRoutes.ts";
import type {
  Platform,
  PlatformFetch,
  PlatformPrincipal,
  PlatformTenant,
  PlatformToast,
} from "./interfaces/Platform.ts";
import { isLanguage, type Language } from "./languages.ts";

/** A slug of ADR G-0016 §1; `platform` is reserved. */
const SLUG = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

export interface BuildPlatformInput {
  readonly principal: PlatformPrincipal;
  readonly tenant: PlatformTenant;
  readonly product: { readonly slug: string; readonly version: string };
  readonly permissions: Iterable<string>;
  readonly language: Language;
  readonly resources: Readonly<Partial<Record<Language, TranslationResource>>>;
  readonly subscribe: SubscribeToEvents;
  readonly toast: (toast: PlatformToast) => void;
  readonly fetch?: PlatformFetch;
}

/**
 * A frozen platform object with only the members of the contract, so
 * nothing else the caller knows (an email address, a token) reaches the
 * module. Shared by the host's `createPlatform` and the test platform.
 */
export function buildPlatform(input: BuildPlatformInput): Platform {
  const { slug, version } = input.product;
  if (typeof slug !== "string" || !SLUG.test(slug) || slug === "platform") {
    throw new FundusError("invalid_config", `${JSON.stringify(slug)} is not a product slug.`);
  }
  if (!isLanguage(input.language)) {
    throw new FundusError("invalid_config", `The platform does not speak ${JSON.stringify(input.language)}.`);
  }
  const granted = new Set(input.permissions);
  const { toast } = input;
  return Object.freeze({
    principal: Object.freeze({
      id: input.principal.id,
      type: input.principal.type,
      displayName: input.principal.displayName,
    }),
    tenant: Object.freeze({ id: input.tenant.id, name: input.tenant.name }),
    product: Object.freeze({ slug, namespace: slug.replaceAll("-", "_"), version }),
    permissions: Object.freeze({ has: (permission: string) => granted.has(permission) }),
    fetch: input.fetch ?? createPlatformFetch({ language: input.language }),
    useEvents: createUseEvents(input.subscribe),
    notifications: Object.freeze({
      toast: ({ title, description, tone }: PlatformToast) =>
        toast({ title, ...(description === undefined ? {} : { description }), tone: tone ?? "neutral" }),
    }),
    i18n: createModuleI18n({ namespace: slug, language: input.language, resources: input.resources }),
  });
}
