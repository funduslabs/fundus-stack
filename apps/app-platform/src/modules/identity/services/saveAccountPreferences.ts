import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IHostPreferences } from "../../../interfaces/IHostPreferences.ts";

/** The media type of the platform API. */
const JSON_API = "application/vnd.api+json";

/** The user's own account. */
const ME = "/api/platform/v1/auth/me";

/**
 * Saves a new language or theme on the user's account (`PATCH /auth/me`),
 * with the `ETag` the account has right before in `If-Match`, so every
 * browser starts with it at the next sign-in.
 *
 * @param fetch The platform API of the page, which throws a `FundusError` for an error answer.
 * @param userId The signed-in user.
 * @param changes The language, the theme or both.
 */
export async function saveAccountPreferences(
  fetch: PlatformFetch,
  userId: string,
  changes: Partial<IHostPreferences>,
): Promise<void> {
  const current = await fetch(ME, { headers: { accept: JSON_API } });
  const attributes = {
    ...(changes.language === undefined ? {} : { locale: changes.language }),
    ...(changes.theme === undefined ? {} : { theme: changes.theme }),
  };
  await fetch(ME, {
    method: "PATCH",
    headers: { accept: JSON_API, "content-type": JSON_API, "if-match": current.headers.get("etag") ?? "" },
    body: JSON.stringify({ data: { type: "users", id: userId, attributes } }),
  });
}
