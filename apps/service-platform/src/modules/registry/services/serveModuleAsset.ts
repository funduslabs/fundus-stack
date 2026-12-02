import { FundusError } from "@funduslabs/core";
import { formatTraceparent, limitIdleTime } from "@funduslabs/server";
import { holdsPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ModuleAssetInput } from "../interfaces/ModuleAssetInput.ts";
import { moduleAssetContentTypeOf } from "../mappers/moduleAssetContentTypeOf.ts";
import { hasLicensedAccess } from "./hasLicensedAccess.ts";
import { productCallError } from "./productCallError.ts";

/** Response headers of the product passed on: what lets the browser revalidate. */
const PASSED_RESPONSE_HEADERS = ["etag", "last-modified"] as const;

/** Request headers of the browser passed on: conditional requests only. */
const PASSED_REQUEST_HEADERS = ["if-none-match", "if-modified-since"] as const;

/**
 * Serves a file of a product's module on the tenant origin (ADR G-0016
 * §3.3): only for the accepted version of an `available` product (`404`
 * otherwise, also for a file type other than JavaScript, CSS, JSON, fonts
 * and images), only when the organization's license gives access (`403`
 * `product_not_licensed`) and the caller holds `<namespace>.use` (`403`
 * `permission_missing`). It fetches `<origin>/module/<version>/<path>`
 * with the same method, without cookies, credentials or the query,
 * following no redirect, and passes on `200` and `304` with the media
 * type of the extension, cached only with revalidation through these
 * checks (`ETag`); the product's `404` is a `404`, any other answer
 * `502` `bad_gateway`, no status within `durations.proxyTimeout` `504`.
 */
export async function serveModuleAsset(context: RequestContext, input: ModuleAssetInput): Promise<Response> {
  const product = findRegisteredProduct(context, input.product);
  const manifest = product?.manifest;
  const contentType = moduleAssetContentTypeOf(input.path);
  if (
    product === undefined ||
    manifest === undefined ||
    product.status !== "available" ||
    manifest.version !== input.version ||
    contentType === undefined
  ) {
    throw new FundusError("not_found", "No such module file.", { status: 404 });
  }
  if (!(await hasLicensedAccess(context, { tenantId: requestTenantOf(context).id, product: product.slug }))) {
    throw productCallError("product_not_licensed", `The organization holds no license of ${product.slug}.`);
  }
  if (!(await holdsPermission(context, { permissionId: `${product.namespace}.use` }))) {
    throw productCallError(
      "permission_missing",
      `Loading this needs the permission ${product.namespace}.use.`,
    );
  }
  const origin = product.config.origin.replace(/\/+$/u, "");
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
    upstream = await fetch(`${origin}/module/${manifest.version}/${input.path}`, {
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
      `${product.slug} ${timedOut ? "did not answer in time" : "cannot be reached"}.`,
      { status: timedOut ? 504 : 502 },
    );
  } finally {
    clearTimeout(timer);
  }
  if (upstream.status !== 200 && upstream.status !== 304) {
    await upstream.body?.cancel();
    if (upstream.status === 404) throw new FundusError("not_found", "No such module file.", { status: 404 });
    throw new FundusError("bad_gateway", `${product.slug} answered ${upstream.status}.`, { status: 502 });
  }
  const answer = new Headers({
    "content-type": contentType,
    // Files below a version never change (ADR G-0016 §3.2), but access does: the
    // browser revalidates every time, so a revoked user gets no cached code.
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
