import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useSignInRefusals } from "../clients/useSignInRefusals.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { enforceRateLimit } from "../../../services/enforceRateLimit.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import type { ISignInCodeLane } from "../interfaces/ISignInCodeLane.ts";
import { counterIdOf } from "./counterIdOf.ts";
import { signInNetworkOf } from "./signInNetworkOf.ts";

/** How many times `rateLimits.signInsPerAddress` an address has over all networks, and a known browser alone. */
const ALL_NETWORKS_FACTOR = 4;

/**
 * Counts a sign-in of the address in its realm, which limits how often its
 * codes can be guessed: `rateLimits.signInsPerAddress` per client network
 * (`signInNetworkOf`) and four times as many over all networks, so somebody
 * needs four networks to take them all, per `durations.signInAddressWindow`. The
 * sign-ins of known browsers are counted apart from both.
 *
 * @param context - The context of the request.
 * @param input - The realm, the address and whether the browser is known.
 * @returns Nothing within the limits, else the `429`.
 */
export async function limitSignInsOfAddress(
  context: IRequestContext,
  input: ISignInCodeLane,
): Promise<IResult<void, IRequestError>> {
  const { signInsPerAddress } = usePlatformConfig().rateLimits;
  const partition = partitionOf(input.realm);
  const address = `${partition}:${counterIdOf(input.email)}`;
  const ofAll = signInsPerAddress * ALL_NETWORKS_FACTOR;
  if (input.isKnownBrowser) return countSignIn({ key: `sign-in-known:${address}`, limit: ofAll });
  const network = signInNetworkOf(context.clientAddress);
  const ofNetwork = await countSignIn({
    key: `sign-in-network:${partition}:${counterIdOf(input.email, network)}`,
    limit: signInsPerAddress,
  });
  // A refused sign-in takes none of the others' places.
  return ofNetwork.isOk ? countSignIn({ key: `sign-in:${address}`, limit: ofAll }) : ofNetwork;
}

/** Counts a sign-in against one limit, and a refusal in the metric. */
async function countSignIn(input: {
  readonly key: string;
  readonly limit: number;
}): Promise<IResult<void, IRequestError>> {
  const windowMs = usePlatformConfig().durations.signInAddressWindow;
  const counted = await enforceRateLimit({ policy: "sign-in-address", ...input, windowMs });
  if (!counted.isOk && counted.error.code === "rate_limited")
    useSignInRefusals().add(1, { limit: "address" });
  return counted;
}
