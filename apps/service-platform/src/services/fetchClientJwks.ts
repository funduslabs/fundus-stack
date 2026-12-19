import { attempt, attemptSync, err, type IResult, ok } from "@fundusstack/core";
import { createWayOutFetch, type IRequestError } from "@fundusstack/server";
import { clientJwksSchema } from "../schemas/clientJwksSchema.ts";
import type { IClientJwks } from "../interfaces/IClientJwks.ts";
import type { IFetchClientJwksArgs } from "../interfaces/IFetchClientJwksArgs.ts";
import { signWayOutJwt } from "./signWayOutJwt.ts";
import { useInternalFetch } from "../clients/useInternalFetch.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** Longest a key server may take. */
const TIMEOUT_MS = 5000;

/** Largest key document read. */
const MAX_BYTES = 65_536;

/**
 * Fetches the keys behind a `jwks_uri` through the way out of the gateway
 * (policy § 9.5 (6)), which checks the address it connects to: anyone may
 * register a client, so all private networks are refused too unless
 * `canReachPrivateNetworks`. Redirects are not followed, and time and size are
 * limited.
 *
 * @param input - The URL, the tenant of the client and whether private networks may be reached.
 * @returns The keys, or why they cannot be fetched.
 */
export async function fetchClientJwks(
  input: IFetchClientJwksArgs,
): Promise<IResult<IClientJwks, IRequestError>> {
  const jwt = await signWayOutJwt(input.tenant);
  if (!jwt.isOk) return failure("No JWT for the way out.", jwt.error);
  const send = createWayOutFetch({
    wayOutUrl: usePlatformConfig().wayOut.url,
    token: async () => jwt.value.token,
    fetch: useInternalFetch().fetch,
  });
  const answer = await send(input.url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    shouldRefusePrivateNetworks: !input.canReachPrivateNetworks,
  });
  if (!answer.isOk) return failure("The jwks_uri cannot be reached.", answer.error);
  const body = await readLimited(answer.value);
  if (!body.isOk) return body;
  const parsed = attemptSync<unknown>(() => JSON.parse(body.value));
  const jwks = parsed.isOk ? clientJwksSchema.safeParse(parsed.value) : undefined;
  if (jwks?.success !== true) return failure("The jwks_uri answered no key set.", jwks?.error);
  return ok(jwks.data);
}

/** The body of a `200` answer of at most `MAX_BYTES`. */
async function readLimited(response: Response): Promise<IResult<string, IRequestError>> {
  if (response.status !== 200) {
    await attempt(async () => response.body?.cancel());
    return failure(`The jwks_uri answered ${response.status}.`);
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  const read = await attempt(async () => {
    const reader = response.body?.getReader();
    for (;;) {
      const chunk = await reader?.read();
      if (chunk === undefined || chunk.done) return undefined;
      size += chunk.value.byteLength;
      if (size > MAX_BYTES) return reader?.cancel();
      chunks.push(chunk.value);
    }
  });
  if (!read.isOk) return failure("The jwks_uri answer cannot be read.", read.error);
  if (size > MAX_BYTES) return failure("The jwks_uri answered too much.");
  return ok(Buffer.concat(chunks).toString("utf8"));
}

/** Why the keys cannot be used: `500` `internal`, which a client authentication turns into `invalid_client`. */
function failure(detail: string, cause?: unknown): IResult<never, IRequestError> {
  return err({ code: "internal", detail, cause });
}
