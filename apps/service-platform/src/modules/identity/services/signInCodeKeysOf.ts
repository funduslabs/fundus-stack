import { partitionOf } from "../../../services/partitionOf.ts";
import type { ISignInCodeKeys } from "../interfaces/ISignInCodeKeys.ts";
import type { ISignInCodeLane } from "../interfaces/ISignInCodeLane.ts";
import { counterIdOf } from "./counterIdOf.ts";

/**
 * The Valkey keys of the codes of an address in its realm; a browser that
 * signed in with it before has keys of its own. They hold a hash of the
 * address (`counterIdOf`).
 *
 * @param lane - The realm, the address and whether the browser is known.
 * @returns The keys.
 */
export function signInCodeKeysOf(lane: ISignInCodeLane): ISignInCodeKeys {
  const browser = lane.isKnownBrowser ? "known" : "new";
  const suffix = `${browser}:${partitionOf(lane.realm)}:${counterIdOf(lane.email)}`;
  return { mails: `fundus:sign-in-codes:mails:${suffix}`, code: `fundus:sign-in-codes:out:${suffix}` };
}
