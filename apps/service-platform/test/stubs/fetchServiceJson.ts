import { sendHttpRequest } from "../support/http/sendHttpRequest.ts";
import type { ServiceJsonInput } from "./interfaces/ServiceJsonInput.ts";

/**
 * Fetches a JSON document by its public URL from the local service, sending
 * the URL's host as `Host` so that tenant hosts resolve. Fails unless the
 * answer is `200`.
 */
export async function fetchServiceJson(input: ServiceJsonInput): Promise<unknown> {
  const response = await sendHttpRequest({
    port: input.servicePort,
    host: input.url.host,
    method: "GET",
    path: `${input.url.pathname}${input.url.search}`,
    headers: { accept: "application/json" },
  });
  if (response.status !== 200) throw new Error(`GET ${input.url.href} answered ${response.status}`);
  return response.json;
}
