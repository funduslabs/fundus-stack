import { timingSafeEqual } from "node:crypto";
import { computeTotp } from "./computeTotp.ts";
import type { IFindTotpCounterArgs } from "../interfaces/IFindTotpCounterArgs.ts";
import { TOTP_STEP_MS } from "../constants/TOTP_STEP_MS.ts";

/** Time steps accepted before and after the current one, for clock drift. */
const DRIFT_STEPS = 1;

/**
 * Finds the time step counter a TOTP code belongs to, within one step of
 * clock drift. Steps up to `lastUsedCounter` are refused, so a code cannot
 * be used twice. Returns `undefined` when the code does not match.
 *
 * @param input - The code, the secret, the time in milliseconds and the last counter used.
 * @returns The matching counter, or `undefined`.
 */
export function findTotpCounter(input: IFindTotpCounterArgs): number | undefined {
  const current = Math.floor(input.at / TOTP_STEP_MS);
  for (let counter = current - DRIFT_STEPS; counter <= current + DRIFT_STEPS; counter += 1) {
    if (input.lastUsedCounter !== null && counter <= input.lastUsedCounter) continue;
    const expected = Buffer.from(computeTotp({ secret: input.secret, counter }));
    const actual = Buffer.from(input.code);
    if (expected.length === actual.length && timingSafeEqual(expected, actual)) return counter;
  }
  return undefined;
}
