import { randomInt } from "node:crypto";
import { sendHttpRequest } from "../support/http/sendHttpRequest.ts";
import type { ServiceJsonInput } from "./interfaces/ServiceJsonInput.ts";

/**
 * Fetches a JSON document by its public URL from the local service, sending
 * the URL's host as `Host` so that tenant hosts resolve, from an address
 * of its own. Fails unless the answer is `200`.
 */
export async function fetchServiceJson(input: ServiceJsonInput): Promise<unknown> {
  const response = await sendHttpRequest({
    port: input.servicePort,
    host: input.url.host,
    method: "GET",
    path: `${input.url.pathname}${input.url.search}`,
    // Every fetch comes from its own address, so the stub's many fetches stay below the client rate limit.
    headers: {
      accept: "application/json, application/jwk-set+json",
      "x-forwarded-for": `10.250.${randomInt(256)}.${randomInt(1, 255)}`,
    },
  });
  if (response.status !== 200) throw new Error(`GET ${input.url.href} answered ${response.status}`);
  return response.json;
}
