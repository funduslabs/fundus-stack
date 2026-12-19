import type { IDevRemote } from "../interfaces/IDevRemote.ts";
import type { IServerSetup } from "../interfaces/IServerSetup.ts";

/** Segments and encodings the platform refuses in a path. */
const NON_NORMALIZED_PATH = /(^|\/)\.{1,2}(\/|$)|\/\/|\\|%2f|%5c|%2e/i;

/** Request headers that carry credentials; a module asset request never forwards them. */
const CREDENTIAL_HEADERS = ["cookie", "authorization", "proxy-authorization"] as const;

/**
 * Checks module asset requests before any built-in middleware (the proxy
 * among them) sees them, like the platform does: only `GET` and `HEAD` of
 * normalized paths, and without cookies or authorisation headers.
 *
 * @param remotes - The dev remotes whose path prefixes the guard protects; other requests pass untouched.
 * @returns A dev server setup that registers the guard as middleware.
 */
export function devRemoteGuard(remotes: readonly IDevRemote[]): IServerSetup {
  return ({ server }) => {
    server.middlewares.use((request, response, next) => {
      const path = (request.url ?? "").split("?")[0] ?? "";
      if (!remotes.some(({ prefix }) => path.startsWith(prefix))) {
        next();
        return;
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { allow: "GET, HEAD" }).end();
        return;
      }
      if (NON_NORMALIZED_PATH.test(path)) {
        response.writeHead(400).end();
        return;
      }
      for (const header of CREDENTIAL_HEADERS) Reflect.deleteProperty(request.headers, header);
      next();
    });
  };
}
