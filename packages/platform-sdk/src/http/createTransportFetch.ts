import { FundusError } from "@funduslabs/core";
import type { FetchFunction } from "../interfaces/FetchFunction.ts";
import type { PlatformCredential } from "../interfaces/PlatformCredential.ts";
import type { TransportFetchInput } from "../interfaces/TransportFetchInput.ts";
import { reachPlatform } from "./reachPlatform.ts";
import { tenantOrigin } from "./tenantOrigin.ts";

/**
 * The `fetch` of a platform client. With a credential transport it sends
 * each request to the origin of the credential's tenant with
 * `Authorization: Bearer`, and, when the platform answers `401` and the
 * transport can renew its credential, once more with a new one. A
 * credential rejected twice is dropped as well. With `moduleFetch` it sends
 * the request as it is through the module's `fetch`.
 */
export function createTransportFetch(input: TransportFetchInput): FetchFunction {
  const { transport } = input;
  if ("fetch" in transport) {
    if (input.tenantId !== undefined) {
      throw new FundusError(
        "forbidden",
        "A module in the browser cannot pin a request to a tenant; this call needs a server transport.",
      );
    }
    return reachPlatform(transport.fetch);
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
      const url = new URL(request.url);
      const headers = new Headers(request.headers);
      headers.set("authorization", `Bearer ${credential.token}`);
      const target = new URL(tenantOrigin(input.platformUrl, credential.issuer));
      target.pathname = url.pathname;
      target.search = url.search;
      return send(
        new Request(target, {
          method: request.method,
          headers,
          signal: request.signal,
          ...(body === undefined ? {} : { body }),
        }),
      );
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
