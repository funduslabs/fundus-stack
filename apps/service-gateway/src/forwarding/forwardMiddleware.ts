import { FundusError } from "@fundusstack/core";
import { isNormalizedPath } from "@fundusstack/manifest";
import { readRequestFields, toHttpError } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import { readApplicationContext } from "../readApplicationContext.ts";
import { forwardRequest } from "./forwardRequest.ts";
import { isEventStream } from "./isEventStream.ts";
import { rawPathOf } from "./rawPathOf.ts";
import { admitProductCall } from "./admitProductCall.ts";
import { callerOfToken } from "./callerOfToken.ts";
import { assertSameOrigin } from "../exchange/assertSameOrigin.ts";
import { closeOnRevocation } from "../exchange/closeOnRevocation.ts";
import { replaceCredentials } from "../exchange/replaceCredentials.ts";
import { fallbackPathOf } from "../accessLog/fallbackPathOf.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";
import { OWN_PATHS } from "./OWN_PATHS.ts";
import { assertJwtOfAddress } from "../addressing/assertJwtOfAddress.ts";
import { isServedAt } from "../addressing/isServedAt.ts";
import { notFound } from "../addressing/notFound.ts";
import { suspendedAnswer } from "../addressing/suspendedAnswer.ts";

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
 * product after parsing. Otherwise the gateway gets the product's JWT for the
 * client's credential by token exchange and asks `service-platform` with it
 * whether the call may go on and for the product's address
 * (`admitProductCall`; the answer to a call that may not is the answer to the
 * client), and the request goes to the product with the JWT as bearer token;
 * the cookie and the credential of the client stay behind. A customer service of the tenant
 * (`/api/x-<name>/…`) is reached with the tenant's client certificate,
 * trusted only with the authority its registration names, and only at an
 * address the address guard allows; any other is `502`, and no connection
 * is opened to it.
 *
 * `/_internal/…`, where the platform signs the gateway's client
 * certificates, answers `404`: no client reaches it through the gateway.
 *
 * Before anything goes on, the gateway looks up what the `Host` is
 * (`addressBook`, note "Tenancy", Addressing). A host that is no address of
 * the installation answers `404` like an unknown path, and the address of a
 * suspended tenant `403` (`suspendedAnswer`). The operator address reaches
 * only the operations of the platform whose `servers` name it; the address
 * of a tenant reaches no operation that only the operator address serves.
 * Both are `404` like an unknown path. A JWT a client sends must be of the
 * address (`assertJwtOfAddress`, `401`): the services take the tenant from
 * it alone.
 *
 * Everything else goes to `service-platform`, with the credential its
 * OpenAPI document asks for (`replaceCredentials`): unchanged to an operation
 * of its authorisation server, none to a public one, and a platform JWT
 * instead of the session cookie or opaque token to every other one that takes
 * it; an event stream opened with such a JWT is closed when its session or
 * token is revoked (`closeOnRevocation`). Every other request goes unchanged. A write with a session cookie whose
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
  if (INTERNAL_PATH.test(event.url.pathname) || INTERNAL_PATH.test(rawPath))
    throw notFound(event.url.pathname);
  const address = await application.addressBook.addressOf(fields);
  if (address === undefined) throw notFound(event.url.pathname);
  if (address.address === "tenant" && address.isSuspended) {
    recordAccessTarget(event, { tenantId: address.tenantId });
    return suspendedAnswer({ method: event.req.method, path: event.url.pathname });
  }
  assertJwtOfAddress({ authorization: fields.request.headers.get("authorization"), address });
  const slug = PRODUCT_PATH.exec(event.url.pathname)?.[1];
  const rawSlug = PRODUCT_PATH.exec(rawPath)?.[1];
  const isProductCall = isProduct(slug) || isProduct(rawSlug);
  if (!(await isServedAt({ application, address, method: event.req.method, rawPath, isProductCall }))) {
    throw notFound(event.url.pathname);
  }
  if (isProductCall) {
    if (!isNormalizedPath(rawPath)) {
      throw new FundusError("invalid_request", "The path is not in normalized form.", { status: 400 });
    }
    const receiver = (isProduct(slug) ? slug : rawSlug) ?? "";
    const admission = await admitProductCall({ application, fields, rawPath, receiver });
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
  recordAccessTarget(event, {
    documentUrl,
    ...(address.address === "tenant" ? { tenantId: address.tenantId } : {}),
  });
  const platform = isNormalizedPath(rawPath)
    ? await replaceCredentials({ application, fields, rawPath })
    : undefined;
  if (platform?.forward === false) return platform.answer;
  if (platform?.tenantId !== undefined)
    recordAccessTarget(event, { documentUrl, tenantId: platform.tenantId });
  const answer = await forwardRequest({
    fields,
    durations: application.config.durations,
    transport: application.transport,
    base: application.config.platformUrl,
    path: `${rawPath}${fields.url.search}`,
    service: "service-platform",
    headers: platform?.headers ?? {},
    withhold: new Set([...INTERNAL_HEADERS, ...(platform?.withhold ?? [])]),
  });
  const credentialHash = platform?.credentialHash;
  if (credentialHash === undefined || answer.body === null || !isEventStream(answer.headers)) return answer;
  return new Response(
    closeOnRevocation({
      body: answer.body,
      credentialHash,
      cache: application.exchangeCache,
      intervalMs: application.config.durations.revocationCheck,
    }),
    { status: answer.status, statusText: answer.statusText, headers: answer.headers },
  );
};

/** The major version of the API a path names, `v1` when it names none. */
function versionOf(path: string): string {
  return API_VERSION.exec(path)?.[1] ?? "v1";
}
