/** Key of the sign-in in progress in `history.state`, so a reload resumes it. */
const HISTORY_KEY = "fundusSignIn";

/**
 * The sign-in in progress: its id, the address the code went to, and
 * whether it enrols an authenticator app, whose recovery codes are shown
 * only in the answer that completes it.
 */
export interface PendingSignIn {
  readonly id: string;
  readonly email: string;
  readonly enrolling?: boolean;
}

/** Keeps the sign-in in progress in this history entry, or drops it. */
export function rememberSignIn(pendingSignIn: PendingSignIn | undefined): void {
  const { [HISTORY_KEY]: _dropped, ...state } = historyState();
  history.replaceState(pendingSignIn === undefined ? state : { ...state, [HISTORY_KEY]: pendingSignIn }, "");
}

/** Whether this history entry has a sign-in in progress, which a reload resumes. */
export function hasSavedSignIn(): boolean {
  return savedSignIn() !== undefined;
}

/** The sign-in this history entry started, if any. */
export function savedSignIn(): PendingSignIn | undefined {
  const saved = historyState()[HISTORY_KEY];
  if (!isRecord(saved)) return undefined;
  const { id, email, enrolling } = saved;
  if (typeof id !== "string" || typeof email !== "string") return undefined;
  return enrolling === true ? { id, email, enrolling } : { id, email };
}

/** The state of this history entry as an object. */
function historyState(): Record<string, unknown> {
  const state: unknown = history.state;
  return isRecord(state) ? state : {};
}

/** Whether a value is an object whose properties can be read by name. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
