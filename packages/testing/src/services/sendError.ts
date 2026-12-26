import { STATUS_CODES, type ServerResponse } from "node:http";
import { ERROR_CODES } from "@fundusstack/platform-sdk/core";
import { FAKE_PLATFORM_ERROR_HEADER } from "../constants/FAKE_PLATFORM_ERROR_HEADER.ts";
import { sendJson } from "./sendJson.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/**
 * Writes an error as a JSON:API `errors` document: the
 * `status` of its code, `code`, `title` (the reason phrase, as on the
 * platform), `detail` and `source`. The header `FAKE_PLATFORM_ERROR_HEADER`
 * marks the answer as the fake platform's own, not the product's.
 *
 * @param response - The response to write the error document to.
 * @param error - The error whose code sets the status and whose detail and source are sent.
 */
export function sendError(response: ServerResponse, error: IFakeError): void {
  const { status } = ERROR_CODES[error.code];
  sendJson(response, {
    status,
    headers: { [FAKE_PLATFORM_ERROR_HEADER]: error.code },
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
