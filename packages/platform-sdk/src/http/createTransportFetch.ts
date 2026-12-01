import type { FetchFunction } from "../interfaces/FetchFunction.ts";
import type { PlatformCredential } from "../interfaces/PlatformCredential.ts";
import type { TransportFetchInput } from "../interfaces/TransportFetchInput.ts";
import { reachPlatform } from "./reachPlatform.ts";
import { tenantOrigin } from "./tenantOrigin.ts";

/**
 * The `fetch` of a platform client: sends each request to the origin of
 * the credential's tenant with `Authorization: Bearer`, and, when the
 * platform answers `401` and the transport can renew its credential, once
 * more with a new one.
 */
export function createTransportFetch(input: TransportFetchInput): FetchFunction {
  const send = reachPlatform(input.fetch);
  return async (request) => {
    const body = request.body === null ? undefined : await request.arrayBuffer();
    const sendWith = (credential: PlatformCredential): Promise<Response> => {
      const url = new URL(request.url);
      const headers = new Headers(request.headers);
      headers.set("authorization", `Bearer ${credential.token}`);
      const target = new URL(
        `${url.pathname}${url.search}`,
        tenantOrigin(input.platformUrl, credential.issuer),
      );
      return send(
        new Request(target, {
          method: request.method,
          headers,
          signal: request.signal,
          ...(body === undefined ? {} : { body }),
        }),
      );
    };
    const credential = await input.transport.credential();
    const response = await sendWith(credential);
    if (response.status !== 401 || input.transport.renew === undefined) return response;
    input.transport.renew(credential);
    return sendWith(await input.transport.credential());
  };
}
