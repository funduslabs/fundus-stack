import { isLanguage, type Language, type PlatformFetch } from "@fundusstack/module-sdk";
import type { HostSession } from "../interfaces/hostState.ts";

/** The parts of `GET /auth/me?include=effectivePermissions` the host reads. */
interface MeDocument {
  readonly data: {
    readonly id: string;
    readonly attributes: { readonly displayName?: string; readonly locale?: string };
    readonly relationships?: {
      readonly effectivePermissions?: { readonly data?: readonly { readonly id: string }[] };
    };
  };
}

/** The parts of `GET /organization` the host reads. */
interface OrganizationDocument {
  readonly data: { readonly id: string; readonly attributes: { readonly name: string } };
}

/**
 * The signed-in user, the tenant and the user's effective permissions, from
 * the platform API with the session cookie. The language is the user's
 * `locale`, else the browser's when it is German, else English. Throws the
 * `FundusError` of `fetch` (`unauthenticated` without a session).
 */
export async function readSession(fetch: PlatformFetch, browserLanguage: string): Promise<HostSession> {
  const [me, organization] = await Promise.all([
    readJson<MeDocument>(fetch, "/api/platform/v1/auth/me?include=effectivePermissions"),
    readJson<OrganizationDocument>(fetch, "/api/platform/v1/organization"),
  ]);
  const { attributes } = me.data;
  return {
    principal: { id: me.data.id, type: "user", displayName: attributes.displayName ?? "" },
    tenant: { id: organization.data.id, name: organization.data.attributes.name },
    permissions: (me.data.relationships?.effectivePermissions?.data ?? []).map((permission) => permission.id),
    language: languageOf(attributes.locale, browserLanguage),
  };
}

/** The user's locale if the platform speaks it, else the browser's German, else English. */
function languageOf(locale: string | undefined, browserLanguage: string): Language {
  if (locale !== undefined && isLanguage(locale)) return locale;
  return browserLanguage.toLowerCase().startsWith("de") ? "de" : "en";
}

/** The JSON:API document of a `GET`. */
export async function readJson<T>(fetch: PlatformFetch, path: string): Promise<T> {
  const response = await fetch(path, { headers: { accept: "application/vnd.api+json" } });
  const document: T = await response.json();
  return document;
}
