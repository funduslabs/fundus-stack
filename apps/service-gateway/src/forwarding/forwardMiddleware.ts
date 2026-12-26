import { FundusError } from "@fundusstack/platform-sdk/core";
import { isNormalizedPath } from "@fundusstack/platform-sdk/manifest";
import { readRequestFields, toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { DOCUMENT_PATH } from "./DOCUMENT_PATH.ts";
import { forwardProductCall } from "./forwardProductCall.ts";
import { forwardRequest } from "./forwardRequest.ts";
import { INTERNAL_HEADERS } from "./INTERNAL_HEADERS.ts";
import type { IAddressedRequest } from "./interfaces/IAddressedRequest.ts";
import { isEventStream } from "./isEventStream.ts";
import { rawPathOf } from "./rawPathOf.ts";
import { versionOf } from "./versionOf.ts";
import { assertSameOrigin } from "../exchange/assertSameOrigin.ts";
import { closeOnRevocation } from "../exchange/closeOnRevocation.ts";
import type { IPlatformForwarding } from "../exchange/interfaces/IPlatformForwarding.ts";
import { replaceCredentials } from "../exchange/replaceCredentials.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";
import { OWN_PATHS } from "./OWN_PATHS.ts";
import { assertJwtOfAddress } from "../addressing/assertJwtOfAddress.ts";
import { isServedAt } from "../addressing/isServedAt.ts";
import { notFound } from "../addressing/notFound.ts";
import { suspendedAnswer } from "../addressing/suspendedAnswer.ts";
import { useAddressBook } from "../clients/useAddressBook.ts";
import { useExchangeCache } from "../clients/useExchangeCache.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";
import { usePlatformOperations } from "../clients/usePlatformOperations.ts";
import { forwardWithinRateLimits } from "../rateLimits/forwardWithinRateLimits.ts";
import type { IRateLimitedCaller } from "../rateLimits/interfaces/IRateLimitedCaller.ts";

/** `/api/<slug>` and what follows it. */
const PRODUCT_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** Whether a slug of `/api/<slug>/…` names a product, not the platform. */
function isProduct(slug: string | undefined): boolean {
  return slug !== undefined && slug !== "platform";
}

/** Paths of the platform for the gateway alone, which no client reaches through it, in any spelling. */
const INTERNAL_PATH = /^\/(?:_|%5f)internal(?:\/|%2f|$)/iu;

/**
 * The single entry point: every request but the gateway's own `/health/*`
 * and `/version` goes to the service that serves it, streamed in both
 * directions.
 *
 * A call to a product, `/api/<slug>/…` of every slug but `platform`, is
 * refused with `400` when its path, as the client sent it, is not in
 * normalized form (`isNormalizedPath`), also when the path only names a
 * product after parsing. Otherwise it is admitted by `service-platform` and
 * goes to the product, the customer service (`/api/x-<name>/…`) or the
 * target of the gateway route (`/api/<slug>/v1/proxy/<target>/…`) it names
 * (`forwardProductCall`); on the operator address to the service of the
 * operators it names (`platform.operatorServices`).
 *
 * `/_internal/…`, where the platform signs the gateway's client
 * certificates, answers `404`: no client reaches it through the gateway.
 *
 * Before anything goes on, the gateway looks up what the `Host` is
 * (`addressBook`, note "Tenancy", Addressing). A host that is no address of
 * the installation answers `404` like an unknown path, and the address of a
 * suspended tenant `403` (`suspendedAnswer`). The operator address reaches
 * only the operations of the platform whose `servers` name it and the
 * services of the operators, which the platform admits; the address
 * of a tenant reaches no operation that only the operator address serves.
 * Both are `404` like an unknown path. A request to the address of a service
 * (`platform.serviceAddresses`) never gets here: `serveServiceAddress` answers
 * it before. A JWT a client sends must be of the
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
 * Every request to a service counts against the rate limits of its caller
 * there (`forwardWithinRateLimits`): per tenant and per credential when the
 * gateway exchanged the caller's credential, else per client address.
 *
 * For the access log it records the OpenAPI document of the service that
 * serves the request and the tenant of the caller once they are known
 * (`recordAccessTarget`): the platform's for the platform, the product's for
 * a product, none for a customer service, whose server a tenant entered.
 *
 * @param event - The request to forward.
 * @param next - Handles the gateway's own paths.
 * @returns The answer of the service, or the gateway's own answer.
 */
export const forwardMiddleware: Middleware = async (event, next) => {
  if (OWN_PATHS.includes(event.url.pathname)) return next();
  const read = readRequestFields(event);
  if (!read.isOk) throw toHttpError(read.error);
  const fields = read.value;
  assertSameOrigin(fields);
  const rawPath = rawPathOf(event);
  if (INTERNAL_PATH.test(event.url.pathname) || INTERNAL_PATH.test(rawPath))
    throw notFound(event.url.pathname);
  const address = await useAddressBook().addressOf(fields);
  // `serveServiceAddress` answers everything at the address of a service; nothing here serves one.
  if (address === undefined || address.address === "service") throw notFound(event.url.pathname);
  if (address.address === "tenant" && address.isSuspended) {
    recordAccessTarget(event, { tenantId: address.tenantId });
    return suspendedAnswer({
      method: event.req.method,
      path: event.url.pathname,
      endedDemo: address.endedDemo,
    });
  }
  assertJwtOfAddress({ authorization: fields.request.headers.get("authorization"), address });
  return forwardToService({ event, fields, rawPath, address });
};

/** Forwards the request to a product, a customer service, a gateway route or the platform; a path the address does not serve is `404`. */
async function forwardToService(request: IAddressedRequest): Promise<Response> {
  const { event, rawPath, address } = request;
  const slug = PRODUCT_PATH.exec(event.url.pathname)?.[1];
  const rawSlug = PRODUCT_PATH.exec(rawPath)?.[1];
  const isProductCall = isProduct(slug) || isProduct(rawSlug);
  if (!(await isServedAt({ address, method: event.req.method, rawPath, isProductCall }))) {
    throw notFound(event.url.pathname);
  }
  if (isProductCall) {
    if (!isNormalizedPath(rawPath)) {
      throw new FundusError("invalid_request", "The path is not in normalized form.", { status: 400 });
    }
    const service = (isProduct(slug) ? slug : rawSlug) ?? "";
    return forwardProductCall({
      event,
      fields: request.fields,
      rawPath,
      service,
      isOperatorAddress: address.address === "operator",
    });
  }
  return forwardToPlatform(request);
}

/** Forwards the request to `service-platform`, with the credential its OpenAPI document asks for. */
async function forwardToPlatform(request: IAddressedRequest): Promise<Response> {
  const { event, fields, rawPath, address } = request;
  const documentUrl = new URL(
    `/${DOCUMENT_PATH}/${versionOf(event.url.pathname)}`,
    useGatewayConfig().platformUrl,
  ).href;
  recordAccessTarget(event, {
    documentUrl,
    ...(address.address === "tenant" ? { tenantId: address.tenantId } : {}),
  });
  const platform: IPlatformForwarding = isNormalizedPath(rawPath)
    ? await replaceCredentials({ fields, rawPath })
    : { shouldForward: true, headers: {}, withhold: new Set() };
  if (!platform.shouldForward) return platform.answer;
  if (platform.tenantId !== undefined)
    recordAccessTarget(event, { documentUrl, tenantId: platform.tenantId });
  const { credentialHash, tenantId } = platform;
  const caller: IRateLimitedCaller =
    credentialHash === undefined
      ? { clientAddress: fields.clientAddress }
      : { credentialHash, ...(tenantId === undefined ? {} : { tenantId }) };
  const operation = await usePlatformOperations().operationOf({ method: event.req.method, path: rawPath });
  const hasOAuthErrors = operation?.hasOAuthErrors === true;
  return forwardWithinRateLimits({ service: "platform", caller, hasOAuthErrors }, async () => {
    const answer = await forwardRequest({
      fields,
      durations: useGatewayConfig().durations,
      transport: useInternalTransport(),
      base: useGatewayConfig().platformUrl,
      path: `${rawPath}${fields.url.search}`,
      service: "service-platform",
      headers: platform.headers,
      withhold: new Set([...INTERNAL_HEADERS, ...platform.withhold]),
    });
    return closedOnRevocation(answer, credentialHash);
  });
}

/** An event stream opened with an exchanged credential, closed once the credential is revoked; every other answer as it is. */
function closedOnRevocation(answer: Response, credentialHash: string | undefined): Response {
  if (credentialHash === undefined || answer.body === null || !isEventStream(answer.headers)) return answer;
  return new Response(
    closeOnRevocation({
      body: answer.body,
      credentialHash,
      cache: useExchangeCache(),
      intervalMs: useGatewayConfig().durations.revocationCheck,
    }),
    { status: answer.status, statusText: answer.statusText, headers: answer.headers },
  );
}
