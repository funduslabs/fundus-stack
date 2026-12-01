import { FundusError } from "@fundusstack/core";
import type { IfMatchInput } from "./interfaces/IfMatchInput.ts";

/**
 * Throws `412` `precondition_failed` unless `If-Match` names the current
 * strong `ETag` (or is `*`). Weak tags never match (RFC 9110 §13.1.1). A
 * missing `If-Match` is rejected earlier by `readValidatedHeaders` with `428`.
 */
export function assertIfMatch(input: IfMatchInput): void {
  const tags = input.ifMatch.split(",").map((tag) => tag.trim());
  if (tags.includes("*") || tags.includes(input.currentEtag)) return;
  throw new FundusError("precondition_failed", "If-Match does not match the current ETag of the resource.", {
    status: 412,
    details: { source: { header: "If-Match" } },
  });
}
