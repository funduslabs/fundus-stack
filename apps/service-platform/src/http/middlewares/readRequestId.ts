import { createId } from "@fundusstack/core";

const REQUEST_ID_PATTERN = /^[\w.:-]{1,128}$/;

/**
 * Takes the caller's `X-Request-Id` when it is a safe, short token (from a
 * proxy in front), otherwise creates one (`req_…`).
 */
export function readRequestId(header: string | null): string {
  return header !== null && REQUEST_ID_PATTERN.test(header) ? header : createId("req");
}
