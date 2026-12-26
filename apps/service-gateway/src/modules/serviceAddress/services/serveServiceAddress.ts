import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isNormalizedPath } from "@fundusstack/platform-sdk/manifest";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { recordAccessTarget } from "../../../accessLog/recordAccessTarget.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";
import { DOCUMENT_PATH } from "../../../forwarding/DOCUMENT_PATH.ts";
import { forwardRequest } from "../../../forwarding/forwardRequest.ts";
import { versionOf } from "../../../forwarding/versionOf.ts";
import { forwardWithinRateLimits } from "../../../rateLimits/forwardWithinRateLimits.ts";
import { useServiceOperations } from "../clients/useServiceOperations.ts";
import { INTERNAL_OPERATION_PATH } from "../constants/INTERNAL_OPERATION_PATH.ts";
import type { IServeServiceAddressArgs } from "../interfaces/IServeServiceAddressArgs.ts";
import { refuseAtServiceAddress } from "./refuseAtServiceAddress.ts";
import { withheldHeadersOf } from "./withheldHeadersOf.ts";

/** Headers of an answer that carry a credential; there is no session at this address. */
const CREDENTIAL_HEADERS = ["set-cookie", "authorization"] as const;

/**
 * Answers every request to the address of a service (policy § 9.5 (9), note
 * "API gateway", Service addresses): an operation below `/api/<slug>/` that
 * the service serves there (`servicePathsOf`), and `OPTIONS` on its path, goes
 * to the service; everything else is `404`, whatever it is elsewhere, the
 * health checks, the version and the OpenAPI documents included. The path is
 * judged and forwarded exactly as it was sent, and must be in normalized form.
 *
 * Of the client's headers the service gets only `ALLOWED_HEADERS`, so no
 * cookie, no `Authorization` and none that names another client, path or
 * method; `X-Forwarded-For` holds the client address the gateway determined. Of its answer only
 * `Set-Cookie` and `Authorization` are held back, so CORS is the service's own.
 * The request counts against the limit per client address of the service, a
 * refused one in a counter of its own (`refuseAtServiceAddress`).
 *
 * @param input - The request, its raw path and the address it came to.
 * @returns The answer of the service, `not_found` or `rate_limited`.
 */
export async function serveServiceAddress(
  input: IServeServiceAddressArgs,
): Promise<IResult<Response, IRequestError>> {
  const { event, fields, rawPath, address } = input;
  const api = `/api/${address.slug}`;
  const isOfService = rawPath.startsWith(`${api}/`) && isNormalizedPath(rawPath);
  const documentUrl = new URL(`/${DOCUMENT_PATH}/${versionOf(rawPath)}`, address.url).href;
  const operation = { documentUrl, slug: address.slug, method: fields.request.method, path: rawPath };
  const isServed =
    isOfService &&
    !INTERNAL_OPERATION_PATH.test(rawPath) &&
    (await useServiceOperations().isServed(operation));
  if (!isServed) {
    return err(await refuseAtServiceAddress({ event, fields, service: address.slug, isOfService }));
  }
  recordAccessTarget(event, { documentUrl, fallback: `${api}/{path}` });
  const caller = { clientAddress: fields.clientAddress };
  return ok(
    await forwardWithinRateLimits({ service: address.slug, caller }, async () =>
      withoutCredentials(
        await forwardRequest({
          fields,
          durations: useGatewayConfig().durations,
          transport: useInternalTransport(),
          base: address.url,
          path: `${rawPath.slice(api.length)}${fields.url.search}`,
          service: address.slug,
          headers: {},
          withhold: withheldHeadersOf(fields.request.headers),
        }),
      ),
    ),
  );
}

/** The answer without a header that carries a credential. */
function withoutCredentials(answer: Response): Response {
  const headers = new Headers(answer.headers);
  for (const name of CREDENTIAL_HEADERS) headers.delete(name);
  return new Response(answer.body, { status: answer.status, statusText: answer.statusText, headers });
}
