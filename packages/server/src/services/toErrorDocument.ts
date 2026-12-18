import { STATUS_CODES } from "node:http";
import type { ErrorDetail } from "../interfaces/ErrorDetail.ts";
import type { ErrorDocument } from "../interfaces/ErrorDocument.ts";
import type { ErrorObject } from "../interfaces/ErrorObject.ts";
import type { ResponseError } from "../interfaces/ResponseError.ts";

/**
 * Turns a response error into a JSON:API error document: one error object per
 * problem with `status`, `code`, `title` (the reason phrase), `detail`,
 * `source` and the trace id in `meta`.
 */
export function toErrorDocument(error: ResponseError, traceId: string): ErrorDocument {
  const problems: readonly ErrorDetail[] = error.errors ?? [
    { detail: error.detail, ...(error.source ? { source: error.source } : {}) },
  ];
  return {
    errors: problems.map((problem): ErrorObject => ({
      status: String(error.status),
      code: problem.code ?? error.code,
      title: STATUS_CODES[error.status] ?? "Error",
      detail: problem.detail,
      ...(problem.source ? { source: problem.source } : {}),
      meta: { traceId },
    })),
  };
}
