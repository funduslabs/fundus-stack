import { SIGN_IN_HISTORY_KEY } from "../constants/SIGN_IN_HISTORY_KEY.ts";
import type { IPendingSignIn } from "../interfaces/IPendingSignIn.ts";
import { isRecord } from "./isRecord.ts";

/**
 * The sign-in this history entry started, if any.
 *
 * @returns The sign-in in progress, `undefined` without one.
 */
export function savedSignIn(): IPendingSignIn | undefined {
  const state: unknown = history.state;
  const saved = isRecord(state) ? state[SIGN_IN_HISTORY_KEY] : undefined;
  if (!isRecord(saved)) return undefined;
  const { id, email, enrolling } = saved;
  if (typeof id !== "string" || typeof email !== "string") return undefined;
  return enrolling === true ? { id, email, enrolling } : { id, email };
}
