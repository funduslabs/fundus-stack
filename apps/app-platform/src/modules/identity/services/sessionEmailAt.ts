import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";

/** The parts of `GET /auth/me` the sign-in reads. */
interface IMeEmailDocument {
  /** The user. */
  readonly data?: { readonly attributes?: { readonly email?: unknown } };
}

/**
 * The address of the session's user (`GET /auth/me`).
 *
 * @param fetch The platform's `fetch`.
 * @returns The address; `undefined` without a session or when it cannot be read.
 */
export async function sessionEmailAt(fetch: PlatformFetch): Promise<string | undefined> {
  return fetch("/api/platform/v1/auth/me", { headers: { accept: JSON_API } }).then(
    async (response) => {
      const me: IMeEmailDocument = await response.json();
      const email = me.data?.attributes?.email;
      return typeof email === "string" ? email : undefined;
    },
    () => undefined,
  );
}
