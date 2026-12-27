import { attempt } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { useState } from "react";
import type { IAuthorizationDecision } from "../interfaces/IAuthorizationDecision.ts";
import type { IConsentDecision } from "../interfaces/IConsentDecision.ts";
import { useDecideAuthorization } from "./useDecideAuthorization.ts";

/**
 * The user's answer on the consent screen: saves it, then sends the
 * browser back to the application; the buttons stay off until it leaves.
 *
 * @param fetch The platform's `fetch` of the screens without the console.
 * @param navigate Sends the browser to the application.
 * @returns How to decide, and the state of the decision.
 */
export function useConsentDecision(fetch: PlatformFetch, navigate: (url: string) => void): IConsentDecision {
  const { mutateAsync } = useDecideAuthorization(fetch);
  const [isBusy, setIsBusy] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  async function decide(decision: IAuthorizationDecision): Promise<void> {
    setIsBusy(true);
    setFailure(undefined);
    const decided = await attempt(() => mutateAsync(decision));
    if (!decided.isOk) {
      setIsBusy(false);
      return setFailure(decided.error);
    }
    setIsLeaving(true);
    return navigate(decided.value);
  }
  return { decide: (decision) => void decide(decision), isBusy, isLeaving, failure };
}
