import createClient from "openapi-fetch";
import { createAuthzResource } from "./authz/createAuthzResource.ts";
import { createEventsResource } from "./events/createEventsResource.ts";
import { createTransportFetch } from "./http/createTransportFetch.ts";
import type { PlatformClient } from "./interfaces/PlatformClient.ts";
import type { PlatformClientInput } from "./interfaces/PlatformClientInput.ts";
import type { paths } from "./openapi/v1.ts";

/**
 * Creates a client of the platform API with the transport chosen here
 * (ADR G-0012 §11.3): `forwardedJwt(jwt)` on behalf of the caller, or
 * `productCredentials.forTenant(tenantId)` for background work. Requests
 * go to the credential's tenant; errors are `FundusError`s.
 */
export function createPlatformClient(input: PlatformClientInput): PlatformClient {
  const transport = {
    platformUrl: input.platformUrl,
    transport: input.transport,
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
  };
  const api = createClient<paths>({ baseUrl: input.platformUrl, fetch: createTransportFetch(transport) });
  return {
    authz: createAuthzResource(api),
    events: createEventsResource({ api, transport }),
  };
}
