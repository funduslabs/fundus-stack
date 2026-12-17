import type { IConsentView } from "../interfaces/IConsentView.ts";
import type { IConsentViewOfArgs } from "../interfaces/IConsentViewOfArgs.ts";
import { hasStatus } from "./hasStatus.ts";

/**
 * What the consent screen shows, from the address, the read of the
 * authorization and the user's answer. `401` and `404` alike mean the
 * authorization is gone: expired, of another session, or unknown; `409`
 * means it was answered meanwhile.
 *
 * @param args The `authorization` parameter, the read and the answer.
 * @returns What the screen shows.
 */
export function consentViewOf(args: IConsentViewOfArgs): IConsentView {
  const { authorizationId, read, decision } = args;
  if (authorizationId === null || authorizationId === "") return { kind: "gone" };
  if (hasStatus(read.failure, 401, 404) || hasStatus(decision.failure, 401, 404)) return { kind: "gone" };
  if (read.failure !== undefined) return { kind: "loadFailed" };
  if (read.authorization === undefined) return { kind: "loading" };
  if (read.authorization.status !== "pending" || hasStatus(decision.failure, 409)) return { kind: "decided" };
  return {
    kind: "ready",
    authorization: read.authorization,
    isLeaving: decision.isLeaving,
    hasDecisionFailed: decision.failure !== undefined,
  };
}
