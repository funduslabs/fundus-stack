import { STATUS_CODES, type ServerResponse } from "node:http";
import { FundusError } from "@funduslabs/core";
import { fakePlatformErrorHeader } from "./fakePlatformErrorHeader.ts";
import { sendJson } from "./sendJson.ts";

/**
 * Writes an error as a JSON:API `errors` document (ADR G-0012 §1.2):
 * `status`, `code`, `title` (the reason phrase, as on the platform),
 * `detail` and `source` of a `FundusError`;
 * anything else is `500` `internal`. The header `fakePlatformErrorHeader`
 * marks the answer as the fake platform's own, not the product's; the
 * media type is `application/vnd.api+json` unless `contentType` names
 * another (`application/json` for the authorisation API).
 */
export function sendError(
  response: ServerResponse,
  error: unknown,
  options: { readonly contentType?: string | undefined } = {},
): void {
  const fundusError =
    error instanceof FundusError
      ? error
      : new FundusError("internal", error instanceof Error ? error.message : String(error), { status: 500 });
  const source = fundusError.details?.["source"];
  sendJson(response, {
    status: fundusError.status,
    ...(options.contentType === undefined ? {} : { contentType: options.contentType }),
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
