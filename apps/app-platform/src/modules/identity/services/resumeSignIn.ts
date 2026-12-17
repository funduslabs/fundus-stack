import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import type { IUseSignInFlowArgs } from "../interfaces/IUseSignInFlowArgs.ts";
import { applySignIn } from "./applySignIn.ts";
import { rereadSignIn } from "./rereadSignIn.ts";
import { savedSignIn } from "./savedSignIn.ts";

/**
 * Resumes the sign-in when the screen opens: an existing sign-in, the one
 * of this page's history, or a session, which completes at once unless
 * the sign-in is forced. Otherwise it asks for the email address.
 *
 * @param flow The sign-in flow.
 * @param args The existing sign-in, and whether the sign-in is forced.
 */
export async function resumeSignIn(
  flow: ISignInFlowContext,
  args: Pick<IUseSignInFlowArgs, "initial" | "shouldForceSignIn">,
): Promise<void> {
  if (args.initial !== undefined) return applySignIn(flow, args.initial);
  const saved = savedSignIn();
  if (saved !== undefined) {
    flow.remember(saved);
    return rereadSignIn(flow);
  }
  if (args.shouldForceSignIn !== true && (await flow.requests.hasSession())) return flow.onComplete();
  return flow.setStep({ kind: "email" });
}
