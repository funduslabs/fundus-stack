import { partitionOf } from "../../../services/partitionOf.ts";
import type { ISignInCodeKeys } from "../interfaces/ISignInCodeKeys.ts";
import type { ISignInCodeLane } from "../interfaces/ISignInCodeLane.ts";

/**
 * The Valkey keys of the codes of an address in its realm; a browser that
 * signed in with it before has keys of its own.
 *
 * @param lane - The realm, the address and whether the browser is known.
 * @returns The keys.
 */
export function signInCodeKeysOf(lane: ISignInCodeLane): ISignInCodeKeys {
  const browser = lane.isKnownBrowser ? "known" : "new";
  const suffix = `${browser}:${partitionOf(lane.realm)}:${lane.email}`;
  return { mails: `fundus:sign-in-codes:mails:${suffix}`, code: `fundus:sign-in-codes:out:${suffix}` };
}
