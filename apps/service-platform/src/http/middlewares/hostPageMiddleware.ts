import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import type { Middleware } from "nitro/h3";
import { isNormalizedPath } from "@funduslabs/manifest";
import { readCookie, serializeCookie } from "@funduslabs/server";
import { browserCookieName } from "../../modules/identity/index.ts";
import { createOpaqueToken } from "../../shared/crypto/index.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { rawPathOf } from "../rawPathOf.ts";
import { classifyHost } from "./classifyHost.ts";
import { hostTenantOf } from "./hostTenantOf.ts";

/** Paths the host never answers: the API, module assets and the service's own endpoints. */
const RESERVED_PATH = /^\/(?:api|_modules|_openapi|\.well-known|health)(?:[/.]|$)|^\/version$/u;

/** The media types of the host's files, by extension. */
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json",
  svg: "image/svg+xml",
  png: "image/png",
  ico: "image/x-icon",
  woff2: "font/woff2",
  woff: "font/woff",
  txt: "text/plain; charset=utf-8",
};

/**
 * Placeholder in the host's `index.html` that each answer replaces with a
 * fresh nonce. The host hands the nonce to the style elements its libraries
 * add at runtime (Radix's scroll lock); see `cspNonce.ts` of module-platform.
 */
const NONCE_PLACEHOLDER = /__FUNDUS_CSP_NONCE__/gu;

/**
 * Content Security Policy of the host page (ADR G-0016 §3.3, G-0017): scripts,
 * styles and connections of the tenant origin only, no frames, no plugins.
 * Style elements made at runtime need the page's nonce; inline style
 * attributes stay blocked.
 */
function contentSecurityPolicyOf(nonce: string): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** Headers of every answer of the host. */
const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin",
  "cross-origin-opener-policy": "same-origin",
} as const;

/** The build of module-platform: `FUNDUS_MODULE_PLATFORM_DIR`, else `module-platform` in the working directory. */
let hostDirectory: string | undefined | null = null;

/** The directory of the host's build, or `undefined` when there is none. */
function hostDirectoryOf(): string | undefined {
  if (hostDirectory === null) {
    const directory = resolve(process.env["FUNDUS_MODULE_PLATFORM_DIR"] ?? "module-platform");
    hostDirectory = existsSync(join(directory, "index.html")) ? directory : undefined;
  }
  return hostDirectory;
}

/**
 * The host page `module-platform` (ADR G-0011 §2.2): on a tenant origin
 * it answers `GET` and `HEAD` of every path outside the API, module assets
 * and the service's endpoints with a file of the host's build other than
 * HTML (files below `/static/` cached for good, as their names carry a
 * hash) or else `index.html` with a fresh nonce and the Content Security Policy, so the
 * host's router handles the path (`/notes/releases/v1.2` included). A
 * missing file with an extension below `/static/`, and every request when
 * the service has no host build, goes on to the routes.
 */
export const hostPageMiddleware: Middleware = async (event, next) => {
  const method = event.req.method;
  const path = event.url.pathname;
  const directory = hostDirectoryOf();
  if (directory === undefined || (method !== "GET" && method !== "HEAD") || RESERVED_PATH.test(path)) {
    return next();
  }
  const context = readRequestContext(event);
  const host = classifyHost(context.config, context.url.hostname).kind;
  if ((host !== "tenant" && host !== "single") || !isNormalizedPath(rawPathOf(event))) return next();
  await hostTenantOf(context);
  const file = resolve(directory, `.${path}`);
  const name = path.slice(path.lastIndexOf("/") + 1);
  const extension = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : undefined;
  if (extension !== undefined && extension !== "html" && file.startsWith(directory + sep) && isFile(file)) {
    const contentType = Object.hasOwn(CONTENT_TYPES, extension) ? CONTENT_TYPES[extension] : undefined;
    if (contentType === undefined) return next();
    return answer(method, await readFile(file), {
      "content-type": contentType,
      "cache-control": path.startsWith("/static/") ? "public, max-age=31536000, immutable" : "no-cache",
    });
  }
  // A missing file of the build is not found; every other path, `/static/reports` of a
  // product `static` too, is a page of the router.
  if (path.startsWith("/static/") && extension !== undefined) return next();
  const nonce = createOpaqueToken();
  const page = (await readFile(join(directory, "index.html"), "utf8")).replace(NONCE_PLACEHOLDER, nonce);
  return answer(method, Buffer.from(page), {
    "content-type": CONTENT_TYPES["html"] ?? "text/html",
    "cache-control": "no-store",
    "content-security-policy": contentSecurityPolicyOf(nonce),
    ...browserCookieFor(context.request),
  });
};

/**
 * A `fundus_browser` cookie for a browser that has none, sent only to the
 * sign-in API: it binds the browser before its first sign-in request, so a
 * retried answer is replayed to it alone (ADR 0014 §6.3).
 */
function browserCookieFor(request: Request): Record<string, string> {
  if (readCookie(request, browserCookieName) !== undefined) return {};
  return {
    "set-cookie": serializeCookie({
      name: browserCookieName,
      value: createOpaqueToken(),
      path: "/api/platform/v1/auth",
      sameSite: "Lax",
    }),
  };
}

/** Whether a path names a regular file. */
function isFile(path: string): boolean {
  return statSync(path, { throwIfNoEntry: false })?.isFile() === true;
}

/** A `200` with the file, or only its headers for `HEAD`. */
function answer(method: string, body: Buffer, headers: Record<string, string>): Response {
  return new Response(method === "HEAD" ? null : new Uint8Array(body), {
    status: 200,
    headers: { ...SECURITY_HEADERS, ...headers, "content-length": String(body.byteLength) },
  });
}
