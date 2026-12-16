import { FundusError } from "@fundusstack/core";
import { formatTraceparent, limitIdleTime } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ModuleAssetInput } from "../interfaces/ModuleAssetInput.ts";
import { moduleAssetContentTypeOf } from "../mappers/moduleAssetContentTypeOf.ts";
import { modulesOfTenant } from "./modulesOfTenant.ts";

/** Response headers of the product passed on: what lets the browser revalidate. */
const PASSED_RESPONSE_HEADERS = ["etag", "last-modified"] as const;

/** Request headers of the browser passed on: conditional requests only. */
const PASSED_REQUEST_HEADERS = ["if-none-match", "if-modified-since"] as const;

/**
 * Serves a file of a module of the tenant on the tenant's origin, until the
 * module proxy of `service-gateway` takes this over (FUN-157): only for a
 * module of the installation in the tenant's module list, so of a product
 * enabled for the tenant (`404` otherwise, also for a file type other than
 * JavaScript, CSS, JSON, fonts and images). Customer modules are served only
 * by the module proxy, over mTLS. It checks no permission: every user of the
 * tenant loads every module's configuration, whose `isEnabled` decides.
 * It fetches `<module url>/<path>` with the same method, without cookies,
 * credentials or the query, following no redirect, and passes on `200` and
 * `304` with the media type of the extension, revalidated every time
 * (`ETag`), so a new build is live on the next page load; the module's `404`
 * is a `404`, any other answer `502` `bad_gateway`, no status within
 * `durations.proxyTimeout` `504`.
 */
export async function serveModuleAsset(context: RequestContext, input: ModuleAssetInput): Promise<Response> {
  const contentType = moduleAssetContentTypeOf(input.path);
  const module =
    contentType === undefined
      ? undefined
      : (await modulesOfTenant(context, { tenantId: requestTenantOf(context).id })).find(
          (candidate) => candidate.slug === input.module && candidate.source === "installation",
        );
  if (module === undefined || contentType === undefined) {
    throw new FundusError("not_found", "No such module file.", { status: 404 });
  }
  const base = module.url.replace(/\/+$/u, "");
  const headers = new Headers({
    "x-request-id": context.requestId,
    traceparent: formatTraceparent(context.trace),
  });
  for (const name of PASSED_REQUEST_HEADERS) {
    const value = context.request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  const waitForHeaders = new AbortController();
  const timer = setTimeout(
    () => waitForHeaders.abort(new DOMException("No answer in time.", "TimeoutError")),
    context.config.durations.proxyTimeout,
  );
  let upstream: Response;
  try {
    upstream = await fetch(`${base}/${input.path}`, {
      method: input.method,
      headers,
      credentials: "omit",
      redirect: "manual",
      signal: AbortSignal.any([waitForHeaders.signal, context.request.signal]),
    });
  } catch {
    const timedOut = waitForHeaders.signal.aborted;
    throw new FundusError(
      timedOut ? "gateway_timeout" : "bad_gateway",
      `${module.slug} ${timedOut ? "did not answer in time" : "cannot be reached"}.`,
      { status: timedOut ? 504 : 502 },
    );
  } finally {
    clearTimeout(timer);
  }
  if (upstream.status !== 200 && upstream.status !== 304) {
    await upstream.body?.cancel();
    if (upstream.status === 404) throw new FundusError("not_found", "No such module file.", { status: 404 });
    throw new FundusError("bad_gateway", `${module.slug} answered ${upstream.status}.`, { status: 502 });
  }
  const answer = new Headers({
    "content-type": contentType,
    // The entry has no content hash and changes with every build: the browser revalidates every time.
    "cache-control": "private, no-cache",
    "x-content-type-options": "nosniff",
    "cross-origin-resource-policy": "same-origin",
    // A file opened on its own (an SVG) runs nothing on the tenant origin.
    "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  });
  for (const name of PASSED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value !== null) answer.set(name, value);
  }
  const body =
    upstream.body === null || input.method === "HEAD" || upstream.status === 304
      ? null
      : limitIdleTime(upstream.body, { idleTimeoutMs: context.config.durations.proxyIdleTimeout });
  return new Response(body, { status: upstream.status, headers: answer });
}
