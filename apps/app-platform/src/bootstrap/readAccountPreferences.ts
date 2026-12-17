import { isLanguage, type PlatformFetch } from "@fundusstack/module-sdk";
import type { IHostPreferences } from "../interfaces/IHostPreferences.ts";
import { isThemeChoice } from "../services/isThemeChoice.ts";
import { readJson } from "./readSession.ts";

/** The parts of `GET /auth/me?fields[users]=locale,theme` the host reads. */
interface MePreferencesDocument {
  readonly data: { readonly attributes: { readonly locale?: string; readonly theme?: string } };
}

/**
 * The language and theme the user saved on their account, which the
 * console takes at sign-in in every browser; nothing for a value the user
 * never chose or the console does not offer.
 *
 * @param fetch The platform API with the session of the page.
 * @returns The account's choices.
 */
export async function readAccountPreferences(fetch: PlatformFetch): Promise<Partial<IHostPreferences>> {
  const me = await readJson<MePreferencesDocument>(
    fetch,
    "/api/platform/v1/auth/me?fields[users]=locale,theme",
  );
  const { locale, theme } = me.data.attributes;
  return {
    ...(locale !== undefined && isLanguage(locale) ? { language: locale } : {}),
    ...(isThemeChoice(theme) ? { theme } : {}),
  };
}
