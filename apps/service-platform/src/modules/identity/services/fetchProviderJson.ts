import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { fetchThroughWayOut } from "../../../services/fetchThroughWayOut.ts";
import type { IFetchProviderJsonArgs } from "../interfaces/IFetchProviderJsonArgs.ts";

/** Longest an identity provider may take. */
const TIMEOUT_MS = 5000;

/**
 * Fetches a JSON document of an identity provider through the way out of
 * the gateway (policy § 9.5 (6)) for a test of the provider: `unreachable`
 * without an answer or with another status than `200`, `invalid_document`
 * when the answer is no JSON.
 *
 * @param input - The tenant, the URL and the largest document read.
 * @returns The parsed JSON, or why there is none.
 */
export async function fetchProviderJson(
  input: IFetchProviderJsonArgs,
): Promise<IResult<unknown, "unreachable" | "invalid_document">> {
  const answer = await fetchThroughWayOut({
    url: input.url,
    tenant: input.tenant,
    headers: { accept: "application/json" },
    timeoutMs: TIMEOUT_MS,
    maxBytes: input.maxBytes,
  });
  if (!answer.isOk || answer.value.status !== 200) return err("unreachable");
  const json = attemptSync<unknown>(() => JSON.parse(answer.value.body));
  return json.isOk ? ok(json.value) : err("invalid_document");
}
