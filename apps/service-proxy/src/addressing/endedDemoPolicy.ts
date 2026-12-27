import { createHash } from "node:crypto";
import { memoize } from "@fundusstack/platform-sdk/core";
import { ENDED_DEMO_STYLE } from "./ENDED_DEMO_STYLE.ts";
import { SHUT_PAGE_POLICY } from "./SHUT_PAGE_POLICY.ts";

/**
 * The Content Security Policy of the page of an ended demo: nothing but its
 * own inline style, by the hash of `ENDED_DEMO_STYLE`.
 *
 * @returns The value of the header.
 */
export const endedDemoPolicy: () => string = memoize(() => {
  const hash = createHash("sha256").update(ENDED_DEMO_STYLE, "utf8").digest("base64");
  return `${SHUT_PAGE_POLICY}; style-src 'sha256-${hash}'`;
});
