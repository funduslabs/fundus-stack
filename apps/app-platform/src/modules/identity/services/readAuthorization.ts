import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IAuthorization } from "../interfaces/IAuthorization.ts";
import type { IAuthorizationDocument } from "../interfaces/IAuthorizationDocument.ts";
import { sendJsonApi } from "./sendJsonApi.ts";

/**
 * Reads a pending authorization of this browser's session (`GET /auth/authorizations/{id}`).
 *
 * @param fetch The platform's `fetch` of the screens without the console.
 * @param id The id of the authorization.
 * @returns The authorization.
 */
export async function readAuthorization(
  fetch: PlatformFetch,
  id: string,
): Promise<IAuthorization | undefined> {
  const path = `/auth/authorizations/${encodeURIComponent(id)}`;
  const document = await sendJsonApi<IAuthorizationDocument>(fetch, { method: "GET", path });
  return document === undefined ? undefined : { ...document.data.attributes, id: document.data.id };
}
