import type { ISecretSourceFetchInit } from "@fundusstack/server-sdk/secrets";
import { useInternalFetch } from "../../../clients/useInternalFetch.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { fetchThroughWayOut } from "../../../services/fetchThroughWayOut.ts";
import { SOURCE_ANSWER_MAX_BYTES } from "../constants/SOURCE_ANSWER_MAX_BYTES.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import { isInternalSourceUrl } from "./isInternalSourceUrl.ts";

/**
 * Sends one request to a source: through the way out of the gateway, which
 * checks the address and presents the client certificate of the tenant when
 * the source asks for one, or directly to an integration of the operator
 * inside the cluster.
 *
 * @param target - The tenant and the source.
 * @param url - The URL of the operation.
 * @param init - The request of the client.
 * @returns The answer; rejects when the source cannot be reached.
 */
export async function fetchSource(
  target: { readonly tenant: ITenant; readonly source: Pick<ISecretSource, "url"> },
  url: string,
  init: ISecretSourceFetchInit,
): Promise<Response> {
  if (isInternalSourceUrl(target.source.url)) return useInternalFetch().fetch(url, init);
  const answer = await fetchThroughWayOut({
    url,
    tenant: target.tenant,
    method: init.method === "POST" ? "POST" : "GET",
    headers: init.headers,
    ...(init.body === undefined ? {} : { body: init.body }),
    timeoutMs: usePlatformConfig().durations.secretSourceTimeout,
    maxBytes: SOURCE_ANSWER_MAX_BYTES,
  });
  if (!answer.isOk) {
    return Promise.reject(new Error("The source cannot be reached.", { cause: answer.error }));
  }
  const { status, contentType, retryAfter, body } = answer.value;
  return new Response(body === "" ? null : body, {
    status,
    headers: { "content-type": contentType, ...(retryAfter === null ? {} : { "retry-after": retryAfter }) },
  });
}
