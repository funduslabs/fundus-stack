import { attempt } from "@fundusstack/platform-sdk/core";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { DEFAULT_RETRY_AFTER_SECONDS } from "../constants/DEFAULT_RETRY_AFTER_SECONDS.ts";
import type { IInvitationAcceptance } from "../interfaces/IInvitationAcceptance.ts";
import type { IUseAcceptInvitationArgs } from "../interfaces/IUseAcceptInvitationArgs.ts";
import { hasStatus } from "../services/hasStatus.ts";
import { useBlockedFor } from "./useBlockedFor.ts";

/**
 * Accepts an invitation (`POST /auth/invitation-acceptances`): a completed
 * sign-in leaves for the console, any other continues with the enrolment
 * the organization requires. After a `429`, accepting stays off until
 * `Retry-After`.
 *
 * @param args The API, the `Retry-After` and what follows the acceptance.
 * @returns How to accept, and its state.
 */
export function useAcceptInvitation(args: IUseAcceptInvitationArgs): IInvitationAcceptance {
  const { api, retryAfter, onComplete, onSignIn } = args;
  const [isPending, setIsPending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [blockedFor, setBlockedFor] = useBlockedFor();
  const { mutateAsync } = useMutation({
    mutationFn: ([token, displayName]: readonly [string, string]) => api.acceptInvitation(token, displayName),
  });
  async function accept(token: string, displayName: string): Promise<void> {
    setIsPending(true);
    setFailure(undefined);
    const accepted = await attempt(() => mutateAsync([token, displayName]));
    if (accepted.isOk && accepted.value.data.attributes.status === "completed") return onComplete();
    if (accepted.isOk) return onSignIn(accepted.value);
    setIsPending(false);
    setFailure(accepted.error);
    if (hasStatus(accepted.error, 429)) setBlockedFor(retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
  }
  return {
    accept: (token, displayName) => void accept(token, displayName),
    isPending,
    failure,
    isBlocked: blockedFor > 0,
  };
}
