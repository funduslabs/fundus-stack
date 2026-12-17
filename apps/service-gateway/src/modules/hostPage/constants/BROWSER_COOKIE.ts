/**
 * The cookie that binds a browser before its first sign-in request, so that
 * `service-platform` replays a retried answer to it alone. It goes only to
 * the sign-in API.
 */
export const BROWSER_COOKIE = {
  /** Its name, which `service-platform` reads. */
  name: "fundus_browser",
  /** The only path it is sent to. */
  path: "/api/platform/v1/auth",
} as const;
