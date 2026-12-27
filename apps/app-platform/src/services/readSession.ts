import { isLanguage, type Language, type PlatformFetch } from "@fundusstack/module-sdk";
import type { IHostSession } from "../interfaces/IHostSession.ts";
import type { IMeDocument } from "../interfaces/IMeDocument.ts";
import type { IOrganizationDocument } from "../interfaces/IOrganizationDocument.ts";
import { readJson } from "./readJson.ts";
import { fallbackLanguageOf } from "./fallbackLanguageOf.ts";

/**
 * The signed-in user, the tenant and the user's effective permissions, from
 * the platform API with the session cookie. The language is the user's
 * `locale`, else the browser's when it is German, else English. Errors are
 * the `FundusError`s of `fetch` (`unauthenticated` without a session).
 *
 * @param fetch The platform API with the session of the page.
 * @param browserLanguage `navigator.language`.
 * @returns The session.
 */
export async function readSession(fetch: PlatformFetch, browserLanguage: string): Promise<IHostSession> {
  const [me, organization] = await Promise.all([
    readJson<IMeDocument>(fetch, "/api/platform/v1/auth/me?include=effectivePermissions"),
    readJson<IOrganizationDocument>(fetch, "/api/platform/v1/organization"),
  ]);
  const { attributes } = me.data;
  return {
    principal: { id: me.data.id, type: "user", displayName: attributes.displayName ?? "" },
    tenant: { id: organization.data.id, name: organization.data.attributes.name },
    permissions: (me.data.relationships?.effectivePermissions?.data ?? []).map((permission) => permission.id),
    language: languageOf(attributes.locale, browserLanguage),
    supportUrl: organization.data.attributes.supportUrl,
  };
}

/** The user's locale if the platform speaks it, else the browser's German, else English. */
function languageOf(locale: string | undefined, browserLanguage: string): Language {
  if (locale !== undefined && isLanguage(locale)) return locale;
  return fallbackLanguageOf(browserLanguage);
}
