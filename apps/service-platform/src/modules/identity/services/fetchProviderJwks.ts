import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { JSONWebKeySet } from "jose";
import { fetchThroughWayOut } from "../../../services/fetchThroughWayOut.ts";
import type { IFetchProviderJwksArgs } from "../interfaces/IFetchProviderJwksArgs.ts";
import { providerJwksSchema } from "../schemas/providerJwksSchema.ts";
import { isProviderSigningKey } from "./isProviderSigningKey.ts";

/** Longest an identity provider may take. */
const TIMEOUT_MS = 5000;

/** Largest key set read. */
const MAX_BYTES = 131_072;

/**
 * Fetches the signing keys of an identity provider from its `jwks_uri`
 * through the way out of the gateway (policy § 9.5 (6)); keys that cannot
 * verify a signature are left out (`isProviderSigningKey`).
 *
 * @param input - The tenant and the URL.
 * @returns The key set, or why it cannot be fetched.
 */
export async function fetchProviderJwks(
  input: IFetchProviderJwksArgs,
): Promise<IResult<JSONWebKeySet, IRequestError>> {
  const answer = await fetchThroughWayOut({
    url: input.url,
    tenant: input.tenant,
    headers: { accept: "application/json" },
    timeoutMs: TIMEOUT_MS,
    maxBytes: MAX_BYTES,
  });
  if (!answer.isOk) return failure("The keys cannot be fetched.", answer.error);
  if (answer.value.status !== 200) return failure(`The jwks_uri answered ${answer.value.status}.`);
  const json = attemptSync<unknown>(() => JSON.parse(answer.value.body));
  const parsed = json.isOk ? providerJwksSchema.safeParse(json.value) : undefined;
  if (parsed?.success !== true) return failure("The jwks_uri answered no key set.", parsed?.error);
  return ok({ keys: parsed.data.keys.filter(isProviderSigningKey) });
}

/** Why the keys cannot be used. */
function failure(detail: string, cause?: unknown): IResult<never, IRequestError> {
  return err({ code: "oauth_discovery_failed", detail, cause });
}
