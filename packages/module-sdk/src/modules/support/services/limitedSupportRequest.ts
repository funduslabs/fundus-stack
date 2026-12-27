import type { ISupportRequest } from "../../../interfaces/ISupportRequest.ts";
import { SUPPORT_REQUEST_LIMITS } from "../constants/SUPPORT_REQUEST_LIMITS.ts";

/**
 * A request without empty texts and no longer than a link can carry.
 *
 * @param request What the request starts with.
 * @returns The request with the texts it has, each cut at its limit.
 */
export function limitedSupportRequest({ subject, message }: ISupportRequest): ISupportRequest {
  const line = subject?.trim().slice(0, SUPPORT_REQUEST_LIMITS.subject) ?? "";
  const text = message?.trim().slice(0, SUPPORT_REQUEST_LIMITS.message) ?? "";
  return { ...(line === "" ? {} : { subject: line }), ...(text === "" ? {} : { message: text }) };
}
