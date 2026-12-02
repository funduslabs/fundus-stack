import type { ServerResponse } from "node:http";
import { FundusError } from "@funduslabs/core";
import { sendJson } from "./sendJson.ts";

/**
 * Writes an error as a JSON:API `errors` document (ADR G-0012 §1.2):
 * `status`, `code`, `title`, `detail` and `source` of a `FundusError`;
 * anything else is `500` `internal`.
 */
export function sendError(response: ServerResponse, error: unknown): void {
  const fundusError =
    error instanceof FundusError
      ? error
      : new FundusError("internal", error instanceof Error ? error.message : String(error), { status: 500 });
  const source = fundusError.details?.["source"];
  sendJson(response, {
    status: fundusError.status,
    body: {
      errors: [
        {
          status: String(fundusError.status),
          code: fundusError.code,
          title: fundusError.code.replaceAll("_", " "),
          detail: fundusError.message,
          ...(source === undefined ? {} : { source }),
        },
      ],
    },
  });
}
