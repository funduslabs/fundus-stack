import { SIGN_IN_HISTORY_KEY } from "../constants/SIGN_IN_HISTORY_KEY.ts";
import type { IPendingSignIn } from "../interfaces/IPendingSignIn.ts";
import { isRecord } from "./isRecord.ts";

/**
 * Keeps the sign-in in progress in this history entry, so a reload resumes
 * it, or drops it.
 *
 * @param pendingSignIn The sign-in in progress; `undefined` drops it.
 */
export function rememberSignIn(pendingSignIn: IPendingSignIn | undefined): void {
  const current: unknown = history.state;
  const { [SIGN_IN_HISTORY_KEY]: _dropped, ...state } = isRecord(current) ? current : {};
  history.replaceState(
    pendingSignIn === undefined ? state : { ...state, [SIGN_IN_HISTORY_KEY]: pendingSignIn },
    "",
  );
}
