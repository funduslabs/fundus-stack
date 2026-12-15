import { FundusError } from "@fundusstack/core";
import type { DocumentIdInput } from "./interfaces/DocumentIdInput.ts";

/**
 * Throws `422` `validation_failed` (`source.pointer` `/data/id`) when an
 * update document names another resource than the one it is sent to. The
 * API document lists `422` for this on every `PATCH`.
 */
export function assertDocumentId(input: DocumentIdInput): void {
  if (input.documentId === input.resourceId) return;
  throw new FundusError("validation_failed", "data.id is not the id of this resource.", {
    status: 422,
    details: { source: { pointer: "/data/id" } },
  });
}
