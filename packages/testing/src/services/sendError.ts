import { STATUS_CODES, type ServerResponse } from "node:http";
import { ERROR_CODES } from "@fundusstack/core";
import { fakePlatformErrorHeader } from "../constants/fakePlatformErrorHeader.ts";
import { sendJson } from "./sendJson.ts";
import type { FakeError } from "../interfaces/FakeError.ts";

/**
 * Writes an error as a JSON:API `errors` document (ADR G-0012 §1.2): the
 * `status` of its code, `code`, `title` (the reason phrase, as on the
 * platform), `detail` and `source`. The header `fakePlatformErrorHeader`
 * marks the answer as the fake platform's own, not the product's.
 */
export function sendError(response: ServerResponse, error: FakeError): void {
  const { status } = ERROR_CODES[error.code];
  sendJson(response, {
    status,
    headers: { [fakePlatformErrorHeader]: error.code },
    body: {
      errors: [
        {
          status: String(status),
          code: error.code,
          title: STATUS_CODES[status] ?? "Error",
          detail: error.detail,
          ...(error.source === undefined ? {} : { source: error.source }),
        },
      ],
    },
  });
}
