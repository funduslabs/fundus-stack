import { randomBytes } from "node:crypto";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { HOST_HEADERS } from "../constants/HOST_HEADERS.ts";
import { NONCE_PLACEHOLDER } from "../constants/NONCE_PLACEHOLDER.ts";
import type { IServeHostPageArgs } from "../interfaces/IServeHostPageArgs.ts";
import { browserCookieOf } from "./browserCookieOf.ts";
import { contentSecurityPolicyOf } from "./contentSecurityPolicyOf.ts";
import { fetchHostFile } from "./fetchHostFile.ts";
import { localOriginsOf } from "./localOriginsOf.ts";

/** Response headers of `app-platform` passed on for a file of the host. */
const PASSED_HEADERS = ["content-type", "content-length", "cache-control", "etag", "last-modified"] as const;

/**
 * The host page `app-platform` at a tenant's address (note "Architecture
 * overview"): the path goes to `app-platform`, which answers a file of the
 * host's build or, for every other path, its page, so the host's router
 * handles the path. A file is passed on with the media type and caching of
 * `app-platform`. The page gets a fresh nonce in place of its placeholder,
 * `Cache-Control: no-store`, the Content Security Policy with the user's
 * local modules (`contentSecurityPolicyOf`) and, for a browser without one,
 * the browser cookie. Every answer gets the security headers of the host.
 * The gateway checks no permission: the page is public, its API calls are
 * not.
 *
 * @param args - The application, the request and the address of `app-platform`.
 * @returns The answer; `not_found` for a file the build does not have,
 *   `bad_gateway` for any other answer but `200` and `304`.
 */
export async function serveHostPage(args: IServeHostPageArgs): Promise<IResult<Response, IRequestError>> {
  const answer = await fetchHostFile(args);
  if (!answer.isOk) return answer;
  const upstream = answer.value;
  if (upstream.status !== 200 && upstream.status !== 304) return refusalOf(args, upstream);
  const isPage = upstream.headers.get("content-type")?.startsWith("text/html") === true;
  if (isPage && upstream.status === 200) return ok(await pageOf(args, upstream));
  return ok(await fileOf(args, upstream));
}

/** The error for any answer of `app-platform` but `200` and `304`, whose body is cancelled. */
async function refusalOf(
  args: IServeHostPageArgs,
  upstream: Response,
): Promise<IResult<Response, IRequestError>> {
  await upstream.body?.cancel();
  if (upstream.status === 404) {
    return err({ code: "not_found", detail: `No operation has the path ${args.fields.url.pathname}.` });
  }
  return err({ code: "bad_gateway", detail: `app-platform answered ${upstream.status}.` });
}

/** A file of the host's build, or a `304` for it, with the media type and caching of `app-platform`. */
async function fileOf(args: IServeHostPageArgs, upstream: Response): Promise<Response> {
  const headers = new Headers(HOST_HEADERS);
  for (const name of PASSED_HEADERS) {
    const value = upstream.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  if (args.fields.request.method === "HEAD") await upstream.body?.cancel();
  const body = args.fields.request.method === "HEAD" ? null : upstream.body;
  return new Response(body, { status: upstream.status, headers });
}

/** The page with a fresh nonce, its policy and, for a new browser, the browser cookie. */
async function pageOf(args: IServeHostPageArgs, upstream: Response): Promise<Response> {
  const nonce = randomBytes(32).toString("base64url");
  const page = Buffer.from((await upstream.text()).replace(NONCE_PLACEHOLDER, nonce));
  const policy = contentSecurityPolicyOf({ nonce, localOrigins: await localOriginsOf(args) });
  return new Response(args.fields.request.method === "HEAD" ? null : page, {
    status: 200,
    headers: {
      ...HOST_HEADERS,
      "content-type": "text/html; charset=utf-8",
      "content-length": String(page.byteLength),
      "cache-control": "no-store",
      "content-security-policy": policy,
      ...browserCookieOf(args.fields.request),
    },
  });
}
