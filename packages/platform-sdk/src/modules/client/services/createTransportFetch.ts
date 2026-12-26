import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IFetchFunction } from "../../api/interfaces/IFetchFunction.ts";
import type { IModuleFetchTransport } from "../../api/interfaces/IModuleFetchTransport.ts";
import { toErrorResponse } from "../../api/services/toErrorResponse.ts";
import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { isErrorCode } from "../../core/services/isErrorCode.ts";
import { ok } from "../../core/services/ok.ts";
import type { ICredentialFetchContext } from "../interfaces/ICredentialFetchContext.ts";
import type { IPlatformCredential } from "../interfaces/IPlatformCredential.ts";
import type { IPlatformTransport } from "../interfaces/IPlatformTransport.ts";
import type { ICreateTransportFetchArgs } from "../interfaces/ICreateTransportFetchArgs.ts";
import type { IRetargetArgs } from "../interfaces/IRetargetArgs.ts";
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
 * with an error document (`toErrorResponse` of `@fundusstack/platform-sdk/api`), so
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
  if (!("credential" in transport)) return moduleTransportFetch(input, transport);
  return credentialTransportFetch(input, transport);
}

/** The `fetch` of a module transport: through the module's `fetch` to the origin the module runs on. */
function moduleTransportFetch(
  input: ICreateTransportFetchArgs,
  transport: IModuleFetchTransport,
): IFetchFunction {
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

/** The `fetch` of a credential transport: with `Authorization: Bearer` to the origin of the credential's tenant. */
function credentialTransportFetch(
  input: ICreateTransportFetchArgs,
  transport: IPlatformTransport,
): IFetchFunction {
  const internal = input.internalUrl === undefined ? undefined : internalOrigin(input.internalUrl);
  if (internal !== undefined && !internal.isOk) return refuseEvery(internal.error);
  const context: ICredentialFetchContext = {
    input,
    transport,
    send: reachPlatform(input.fetch),
    ...(internal === undefined ? {} : { internalOrigin: internal.value }),
  };
  return (request) => sendRenewing(context, request);
}

/** Sends a request with the transport's credential and, after a `401` it can renew, once more with a new one. */
async function sendRenewing(context: ICredentialFetchContext, request: Request): Promise<Response> {
  const { transport } = context;
  const outgoing = { request, body: request.body === null ? undefined : await request.arrayBuffer() };
  const credential = await credentialOf(context);
  if (!credential.isOk) return toErrorResponse(credential.error);
  const response = await sendWith(context, outgoing, credential.value);
  if (response.status !== 401 || transport.renew === undefined) return response;
  transport.renew(credential.value);
  await response.body?.cancel();
  const renewed = await credentialOf(context);
  if (!renewed.isOk) return toErrorResponse(renewed.error);
  const retried = await sendWith(context, outgoing, renewed.value);
  if (retried.status === 401) transport.renew(renewed.value);
  return retried;
}

/** Sends the request with the credential to the origin of its tenant, or to the internal address. */
async function sendWith(
  context: ICredentialFetchContext,
  outgoing: Pick<IRetargetArgs, "request" | "body">,
  credential: IPlatformCredential,
): Promise<Response> {
  const { input } = context;
  const headers = new Headers(outgoing.request.headers);
  headers.set("authorization", `Bearer ${credential.token}`);
  const traceparent = input.traceparent?.();
  if (traceparent !== undefined) headers.set("traceparent", traceparent);
  // The issuer must be a tenant of the platform even when the request goes to the internal address.
  const origin = tenantOrigin({
    platformUrl: input.platformUrl,
    ...(input.demoPlatformUrl === undefined ? {} : { demoPlatformUrl: input.demoPlatformUrl }),
    issuer: credential.issuer,
  });
  if (!origin.isOk) return toErrorResponse(origin.error);
  return context.send(retarget({ ...outgoing, origin: context.internalOrigin ?? origin.value, headers }));
}

/** The transport's credential, refused when it belongs to another tenant than the request's. */
async function credentialOf(
  context: ICredentialFetchContext,
): Promise<IResult<IPlatformCredential, IApiError>> {
  const { input, transport } = context;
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
