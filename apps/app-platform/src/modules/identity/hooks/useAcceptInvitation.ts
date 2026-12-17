import { attempt } from "@fundusstack/core";
import { useState } from "react";
import { DEFAULT_RETRY_AFTER_SECONDS } from "../constants/DEFAULT_RETRY_AFTER_SECONDS.ts";
import type { IInvitationAcceptance } from "../interfaces/IInvitationAcceptance.ts";
import type { IUseAcceptInvitationArgs } from "../interfaces/IUseAcceptInvitationArgs.ts";
import { hasStatus } from "../services/hasStatus.ts";
import { useBlockedFor } from "./useBlockedFor.ts";

/**
 * Accepts an invitation (`POST /auth/invitations/accept`): a completed
 * sign-in leaves for the console, any other continues with the enrolment
 * the organization requires. After a `429`, accepting stays off until
 * `Retry-After`.
 *
 * @param args The API, the `Retry-After` and what follows the acceptance.
 * @returns How to accept, and its state.
 */
export function useAcceptInvitation(args: IUseAcceptInvitationArgs): IInvitationAcceptance {
  const [isPending, setIsPending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [blockedFor, setBlockedFor] = useBlockedFor();
  async function accept(token: string, displayName: string): Promise<void> {
    setIsPending(true);
    setFailure(undefined);
    const accepted = await attempt(() => args.api.acceptInvitation(token, displayName));
    if (accepted.isOk && accepted.value.data.attributes.status === "completed") return args.onComplete();
    if (accepted.isOk) return args.onSignIn(accepted.value);
    setIsPending(false);
    setFailure(accepted.error);
    if (hasStatus(accepted.error, 429)) setBlockedFor(args.retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
  }
  return {
    accept: (token, displayName) => void accept(token, displayName),
    isPending,
    failure,
    isBlocked: blockedFor > 0,
  };
}
