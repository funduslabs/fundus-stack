import { FundusError } from "@fundusstack/core";
import { isNormalizedPath } from "@fundusstack/manifest";
import { readRequestFields, toHttpError } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import { readApplicationContext } from "../readApplicationContext.ts";
import { forwardRequest } from "./forwardRequest.ts";
import { rawPathOf } from "./rawPathOf.ts";
import { admitProductCall } from "./admitProductCall.ts";
import { callerOfToken } from "./callerOfToken.ts";
import { assertSameOrigin } from "../exchange/assertSameOrigin.ts";
import { replaceCredentials } from "../exchange/replaceCredentials.ts";
import { fallbackPathOf } from "../accessLog/fallbackPathOf.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";
import { OWN_PATHS } from "./OWN_PATHS.ts";

/** `/api/<slug>` and what follows it. */
const PRODUCT_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** Whether a slug of `/api/<slug>/…` names a product, not the platform. */
function isProduct(slug: string | undefined): boolean {
  return slug !== undefined && slug !== "platform";
}

/** `/api/<slug>/v<N>`: the major version of an API, which names its OpenAPI document. */
const API_VERSION = /^\/api\/[^/]+\/(v[1-9]\d?)(?:\/|$)/u;

/** Where a service publishes its OpenAPI document (policy § 9.5 (7)), relative to its address. */
const DOCUMENT_PATH = ".well-known/fundus-openapi";

/** Paths of the platform for the gateway alone, which no client reaches through it, in any spelling. */
const INTERNAL_PATH = /^\/(?:_|%5f)internal(?:\/|%2f|$)/iu;

/** Headers of the client that never reach `service-platform` or a product. */
const INTERNAL_HEADERS: ReadonlySet<string> = new Set(["x-fundus-admission", "x-fundus-lookup"]);

/**
 * The single entry point: every request but the gateway's own `/health/*`
 * and `/version` goes to the service that serves it, streamed in both
 * directions.
 *
 * A call to a product, `/api/<slug>/…` of every slug but `platform`, is
 * refused with `400` when its path, as the client sent it, is not in
 * normalized form (`isNormalizedPath`), also when the path only names a
 * product after parsing. Otherwise `service-platform` is asked whether the
 * call may go on and for the product's address and JWT (the answer to a
 * call that may not is the answer to the client), and the request goes to
 * the product with the JWT as bearer token; the cookie and the credential
 * of the client stay behind. A customer service of the tenant
 * (`/api/x-<name>/…`) is reached with the tenant's client certificate,
 * trusted only with the authority its registration names, and only at an
 * address the address guard allows; any other is `502`, and no connection
 * is opened to it.
 *
 * `/_internal/…`, where the platform signs the gateway's client
 * certificates, answers `404`: no client reaches it through the gateway.
 *
 * Everything else goes to `service-platform`. To an operation of
 * `/api/platform/…` that is not one of its authorisation server, the session
 * cookie or opaque token is replaced by a platform JWT (`replaceCredentials`);
 * every other request goes unchanged. A write with a session cookie whose
 * `Origin` is not the requested host is refused first (`assertSameOrigin`).
 * The gateway checks no permission.
 *
 * For the access log it records the OpenAPI document of the service that
 * serves the request and the tenant of the caller once they are known
 * (`recordAccessTarget`): the platform's for the platform, the product's for
 * a product, none for a customer service, whose server a tenant entered.
 */
export const forwardMiddleware: Middleware = async (event, next) => {
  if (OWN_PATHS.has(event.url.pathname)) return next();
  const application = readApplicationContext(event);
  const read = readRequestFields(event);
  if (!read.isOk) throw toHttpError(read.error);
  const fields = read.value;
  assertSameOrigin(fields);
  const rawPath = rawPathOf(event);
  if (INTERNAL_PATH.test(event.url.pathname) || INTERNAL_PATH.test(rawPath)) {
    throw new FundusError("not_found", `No operation has the path ${event.url.pathname}.`, { status: 404 });
  }
  const slug = PRODUCT_PATH.exec(event.url.pathname)?.[1];
  const rawSlug = PRODUCT_PATH.exec(rawPath)?.[1];
  if (isProduct(slug) || isProduct(rawSlug)) {
    if (!isNormalizedPath(rawPath)) {
      throw new FundusError("invalid_request", "The path is not in normalized form.", { status: 400 });
    }
    const admission = await admitProductCall({ application, fields, rawPath });
    if (!admission.granted) return admission.answer;
    const caller = callerOfToken(admission.token);
    fields.identifyCaller(caller);
    recordAccessTarget(
      event,
      admission.tenant === undefined
        ? {
            documentUrl: `${admission.base.replace(/\/+$/u, "")}/${DOCUMENT_PATH}/${versionOf(event.url.pathname)}`,
            fallback: fallbackPathOf(event.url.pathname, slug ?? rawSlug),
            ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
          }
        : { tenantId: admission.tenant.id },
    );
    const agent =
      admission.tenant === undefined
        ? undefined
        : await application.tenantTransport.agentFor({
            tenantId: admission.tenant.id,
            authority: admission.tenant.authority,
            signal: fields.request.signal,
          });
    return forwardRequest({
      ...(agent === undefined ? {} : { agent }),
      fields,
      durations: application.config.durations,
      transport: application.transport,
      base: admission.base,
      path: admission.path,
      service: slug ?? "the product",
      headers: { authorization: `Bearer ${admission.token}` },
      withhold: new Set(["cookie", "authorization", "host", ...INTERNAL_HEADERS]),
    });
  }
  const documentUrl = new URL(
    `/${DOCUMENT_PATH}/${versionOf(event.url.pathname)}`,
    application.config.platformUrl,
  ).href;
  recordAccessTarget(event, { documentUrl });
  const platform =
    slug === "platform" && isNormalizedPath(rawPath)
      ? await replaceCredentials({ application, fields, rawPath })
      : undefined;
  if (platform?.forward === false) return platform.answer;
  if (platform?.tenantId !== undefined)
    recordAccessTarget(event, { documentUrl, tenantId: platform.tenantId });
  return forwardRequest({
    fields,
    durations: application.config.durations,
    transport: application.transport,
    base: application.config.platformUrl,
    path: `${rawPath}${fields.url.search}`,
    service: "service-platform",
    headers: platform?.headers ?? {},
    withhold: new Set([...INTERNAL_HEADERS, ...(platform?.withhold ?? [])]),
  });
};

/** The major version of the API a path names, `v1` when it names none. */
function versionOf(path: string): string {
  return API_VERSION.exec(path)?.[1] ?? "v1";
}
