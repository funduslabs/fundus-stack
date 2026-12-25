import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";

/** Up to this many seconds a refusal is a moment; a longer one names the time it ends. */
const MOMENT_SECONDS = 60;

/**
 * What the screen says after a `429`. The platform makes nobody wait longer
 * than a moment except for the next sign-in code, so a longer wait says that
 * no code goes out and until when. It names no reason, which could tell
 * others about the address.
 *
 * @param flow The sign-in flow.
 * @param seconds The seconds of the `Retry-After`.
 * @returns The text.
 */
export function refusedForText(flow: ISignInFlowContext, seconds: number): string {
  if (seconds <= MOMENT_SECONDS) return flow.t("signInRateLimited");
  // Rounded up to the minute the screen shows, so that it is not too early then.
  const minute = 60_000;
  const time = new Date(Math.ceil((Date.now() + seconds * 1000) / minute) * minute);
  return flow.t("signInCodeLater", { time: flow.formatTime(time) });
}
