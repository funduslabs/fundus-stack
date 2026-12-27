import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `conflict` of a change that needs a pending invitation.
 *
 * @param status - The invitation's status.
 * @returns The error.
 */
export function invitationNotPendingError(status: string): IRequestError {
  return { code: "conflict", detail: `The invitation is ${status}.` };
}
