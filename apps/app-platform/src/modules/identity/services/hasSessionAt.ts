import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";

/**
 * Whether the browser has a session (`GET /auth/sessions/current`).
 *
 * @param fetch The platform's `fetch`.
 * @returns `false` without a session or when it cannot be read.
 */
export async function hasSessionAt(fetch: PlatformFetch): Promise<boolean> {
  return fetch("/api/platform/v1/auth/sessions/current", { headers: { accept: JSON_API } }).then(
    () => true,
    () => false,
  );
}
