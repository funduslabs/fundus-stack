import { STATUS_CODES, type ServerResponse } from "node:http";
import { FundusError } from "@fundusstack/core";
import { fakePlatformErrorHeader } from "./fakePlatformErrorHeader.ts";
import { sendJson } from "./sendJson.ts";

/**
 * Writes an error as a JSON:API `errors` document (ADR G-0012 §1.2):
 * `status`, `code`, `title` (the reason phrase, as on the platform),
 * `detail` and `source` of a `FundusError`;
 * anything else is `500` `internal`. The header `fakePlatformErrorHeader`
 * marks the answer as the fake platform's own, not the product's.
 */
export function sendError(response: ServerResponse, error: unknown): void {
  const fundusError =
    error instanceof FundusError
      ? error
      : new FundusError("internal", error instanceof Error ? error.message : String(error), { status: 500 });
  const source = fundusError.details?.["source"];
  sendJson(response, {
    status: fundusError.status,
    headers: { [fakePlatformErrorHeader]: fundusError.code },
    body: {
      errors: [
        {
          status: String(fundusError.status),
          code: fundusError.code,
          title: STATUS_CODES[fundusError.status] ?? "Error",
          detail: fundusError.message,
          ...(source === undefined ? {} : { source }),
        },
      ],
    },
  });
}
