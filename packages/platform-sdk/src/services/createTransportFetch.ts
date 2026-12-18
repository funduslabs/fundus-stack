import { type IApiError, type IFetchFunction, toErrorResponse } from "@fundusstack/api-client";
import { attempt, err, type IResult, isErrorCode, ok } from "@fundusstack/core";
import type { IPlatformCredential } from "../interfaces/IPlatformCredential.ts";
import type { ICreateTransportFetchArgs } from "../interfaces/ICreateTransportFetchArgs.ts";
import { internalOrigin } from "./internalOrigin.ts";
import { moduleOrigin } from "./moduleOrigin.ts";
import { platformError } from "../errors/platformError.ts";
import { reachPlatform } from "./reachPlatform.ts";
import { retarget } from "./retarget.ts";
import { tenantOrigin } from "./tenantOrigin.ts";

/**
 * The `fetch` of a platform client. With a credential transport it sends
 * each request to the origin of the credential's tenant (with `internalUrl`
 * to the platform's internal address, still only for a credential of a
 * tenant of the platform) with `Authorization: Bearer`, and, when the platform answers `401` and the
 * transport can renew its credential, once more with a new one. Each
 * request of a credential transport carries the caller's `traceparent`
 * when the input reads one. A
 * credential rejected twice is dropped as well. With `moduleFetch` it sends
 * the request through the module's `fetch` to the origin the module runs
 * on, never elsewhere. A request pinned to a tenant (event delivery) needs
 * a credential transport and a tenant. A request it cannot send is answered
 * with an error document (`toErrorResponse` of `@fundusstack/api-client`), so
 * the client reads its failure like an error answer.
 *
 * @param input - The transport, platform URL, `fetch` and tenant of the client.
 * @returns The `fetch`.
 */
export function createTransportFetch(input: ICreateTransportFetchArgs): IFetchFunction {
  const { transport } = input;
  if ("tenantId" in input && (typeof input.tenantId !== "string" || input.tenantId === "")) {
    return refuseEvery(platformError("bad_request", "The request names no tenant."));
  }
  if (!("credential" in transport)) {
    if (input.internalUrl !== undefined) {
      return refuseEvery(
        platformError("bad_request", "A module in the browser cannot use the internal address."),
      );
    }
    if ("tenantId" in input) {
      return refuseEvery(
        platformError(
          "forbidden",
          "A module in the browser cannot pin a request to a tenant; this call needs a server transport.",
        ),
      );
    }
    const origin = moduleOrigin(input.platformUrl);
    if (!origin.isOk) return refuseEvery(origin.error);
    const sendThroughModule = reachPlatform(transport.fetch);
    return async (request) => {
      const body = request.body === null ? undefined : await request.arrayBuffer();
      return sendThroughModule(
        retarget({ request, origin: origin.value, headers: new Headers(request.headers), body }),
      );
    };
  }
  const send = reachPlatform(input.fetch);
  const internal = input.internalUrl === undefined ? undefined : internalOrigin(input.internalUrl);
  if (internal !== undefined && !internal.isOk) return refuseEvery(internal.error);
  const credentialOf = async (): Promise<IResult<IPlatformCredential, IApiError>> => {
    // A transport of the caller may still reject instead of returning its failure.
    const attempted = await attempt(() => transport.credential());
    if (!attempted.isOk) return err(failureOfCredential(attempted.error));
    const credential = attempted.value;
    if (!credential.isOk) return credential;
    if (input.tenantId !== undefined && credential.value.tenantId !== input.tenantId) {
      return err(
        platformError(
          "forbidden",
          `The credential belongs to tenant ${credential.value.tenantId}, the request to ${input.tenantId}.`,
        ),
      );
    }
    return ok(credential.value);
  };
  return async (request) => {
    const body = request.body === null ? undefined : await request.arrayBuffer();
    const sendWith = async (credential: IPlatformCredential): Promise<Response> => {
      const headers = new Headers(request.headers);
      headers.set("authorization", `Bearer ${credential.token}`);
      const traceparent = input.traceparent?.();
      if (traceparent !== undefined) headers.set("traceparent", traceparent);
      // The issuer must be a tenant of the platform even when the request goes to the internal address.
      const origin = tenantOrigin(input.platformUrl, credential.issuer);
      if (!origin.isOk) return toErrorResponse(origin.error);
      return send(retarget({ request, origin: internal?.value ?? origin.value, headers, body }));
    };
    const credential = await credentialOf();
    if (!credential.isOk) return toErrorResponse(credential.error);
    const response = await sendWith(credential.value);
    if (response.status !== 401 || transport.renew === undefined) return response;
    transport.renew(credential.value);
    await response.body?.cancel();
    const renewed = await credentialOf();
    if (!renewed.isOk) return toErrorResponse(renewed.error);
    const retried = await sendWith(renewed.value);
    if (retried.status === 401) transport.renew(renewed.value);
    return retried;
  };
}

/** A `fetch` that answers every request with the same error. */
function refuseEvery(error: IApiError): IFetchFunction {
  return async () => toErrorResponse(error);
}

/** The error of a credential that could not be had: its code and status when it has them, else `unavailable`. */
function failureOfCredential(error: unknown): IApiError {
  if (error instanceof Error && "code" in error && isErrorCode(error.code)) {
    const status = "status" in error && typeof error.status === "number" ? error.status : undefined;
    const coded = platformError(error.code, error.message);
    return { ...coded, status: status ?? coded.status, cause: error };
  }
  return { ...platformError("unavailable", "The credential could not be had."), cause: error };
}
