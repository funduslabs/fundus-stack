import { STATUS_CODES } from "node:http";
import type { IErrorDetail } from "../interfaces/IErrorDetail.ts";
import type { IErrorDocument } from "../interfaces/IErrorDocument.ts";
import type { IErrorObject } from "../interfaces/IErrorObject.ts";
import type { IResponseError } from "../interfaces/IResponseError.ts";

/**
 * Turns a response error into a JSON:API error document: one error object per
 * problem with `status`, `code`, `title` (the reason phrase), `detail`,
 * `source`, and `meta` with the facts of the error and the trace id.
 *
 * @param error - The error of the response.
 * @param traceId - The trace id of the request, shown in `meta`.
 * @returns The error document.
 */
export function toErrorDocument(error: IResponseError, traceId: string): IErrorDocument {
  const problems: readonly IErrorDetail[] = error.errors ?? [
    { detail: error.detail, meta: error.meta, ...(error.source ? { source: error.source } : {}) },
  ];
  return {
    errors: problems.map((problem): IErrorObject => ({
      status: String(error.status),
      code: problem.code ?? error.code,
      title: STATUS_CODES[error.status] ?? "Error",
      detail: problem.detail,
      ...(problem.source ? { source: problem.source } : {}),
      meta: { ...problem.meta, traceId },
    })),
  };
}
