import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { clientJwksSchema } from "../schemas/clientJwksSchema.ts";
import type { IClientJwks } from "../interfaces/IClientJwks.ts";
import type { IFetchClientJwksArgs } from "../interfaces/IFetchClientJwksArgs.ts";
import { fetchThroughWayOut } from "./fetchThroughWayOut.ts";

/** Longest a key server may take. */
const TIMEOUT_MS = 5000;

/** Largest key document read. */
const MAX_BYTES = 65_536;

/**
 * Fetches the keys behind a `jwks_uri` through the way out of the gateway
 * (policy § 9.5 (6), `fetchThroughWayOut`), which checks the address it
 * connects to: anyone may register a client, so all private networks are
 * refused too unless `canReachPrivateNetworks`. Redirects are not followed,
 * and time and size are limited.
 *
 * @param input - The URL, the tenant of the client and whether private networks may be reached.
 * @returns The keys, or why they cannot be fetched.
 */
export async function fetchClientJwks(
  input: IFetchClientJwksArgs,
): Promise<IResult<IClientJwks, IRequestError>> {
  const answer = await fetchThroughWayOut({
    url: input.url,
    tenant: input.tenant,
    headers: { accept: "application/json" },
    shouldRefusePrivateNetworks: !input.canReachPrivateNetworks,
    timeoutMs: TIMEOUT_MS,
    maxBytes: MAX_BYTES,
  });
  if (!answer.isOk) return failure("The jwks_uri cannot be reached.", answer.error);
  if (answer.value.status !== 200) return failure(`The jwks_uri answered ${answer.value.status}.`);
  const parsed = attemptSync<unknown>(() => JSON.parse(answer.value.body));
  const jwks = parsed.isOk ? clientJwksSchema.safeParse(parsed.value) : undefined;
  if (jwks?.success !== true) return failure("The jwks_uri answered no key set.", jwks?.error);
  return ok(jwks.data);
}

/** Why the keys cannot be used: `500` `internal`, which a client authentication turns into `invalid_client`. */
function failure(detail: string, cause?: unknown): IResult<never, IRequestError> {
  return err({ code: "internal", detail, cause });
}
