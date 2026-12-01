import { FundusError } from "@funduslabs/core";
import type { FetchFunction } from "../interfaces/FetchFunction.ts";
import type { PlatformCredential } from "../interfaces/PlatformCredential.ts";
import type { TransportFetchInput } from "../interfaces/TransportFetchInput.ts";
import { moduleOrigin } from "./moduleOrigin.ts";
import { reachPlatform } from "./reachPlatform.ts";
import { retarget } from "./retarget.ts";
import { tenantOrigin } from "./tenantOrigin.ts";

/**
 * The `fetch` of a platform client. With a credential transport it sends
 * each request to the origin of the credential's tenant with
 * `Authorization: Bearer`, and, when the platform answers `401` and the
 * transport can renew its credential, once more with a new one. A
 * credential rejected twice is dropped as well. With `moduleFetch` it sends
 * the request through the module's `fetch` to the origin the module runs
 * on, never elsewhere. A request pinned to a tenant (event delivery) needs
 * a credential transport and a tenant.
 */
export function createTransportFetch(input: TransportFetchInput): FetchFunction {
  const { transport } = input;
  if ("tenantId" in input && (typeof input.tenantId !== "string" || input.tenantId === "")) {
    throw new FundusError("bad_request", "The request names no tenant.");
  }
  if (!("credential" in transport)) {
    if ("tenantId" in input) {
      throw new FundusError(
        "forbidden",
        "A module in the browser cannot pin a request to a tenant; this call needs a server transport.",
      );
    }
    const origin = moduleOrigin(input.platformUrl);
    const sendThroughModule = reachPlatform(transport.fetch);
    return async (request) => {
      const body = request.body === null ? undefined : await request.arrayBuffer();
      return sendThroughModule(retarget({ request, origin, headers: new Headers(request.headers), body }));
    };
  }
  const send = reachPlatform(input.fetch);
  /** The transport's credential, checked against the required tenant. */
  const credentialOf = async (): Promise<PlatformCredential> => {
    const credential = await transport.credential();
    if (input.tenantId !== undefined && credential.tenantId !== input.tenantId) {
      throw new FundusError(
        "forbidden",
        `The credential belongs to tenant ${credential.tenantId}, the request to ${input.tenantId}.`,
      );
    }
    return credential;
  };
  return async (request) => {
    const body = request.body === null ? undefined : await request.arrayBuffer();
    const sendWith = (credential: PlatformCredential): Promise<Response> => {
      const headers = new Headers(request.headers);
      headers.set("authorization", `Bearer ${credential.token}`);
      const origin = tenantOrigin(input.platformUrl, credential.issuer);
      return send(retarget({ request, origin, headers, body }));
    };
    const credential = await credentialOf();
    const response = await sendWith(credential);
    if (response.status !== 401 || transport.renew === undefined) return response;
    transport.renew(credential);
    await response.body?.cancel();
    const renewed = await credentialOf();
    const retried = await sendWith(renewed);
    if (retried.status === 401) transport.renew(renewed);
    return retried;
  };
}
