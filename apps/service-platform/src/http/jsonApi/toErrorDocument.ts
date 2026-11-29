import { STATUS_CODES } from "node:http";
import type { FundusError } from "@fundusstack/core";
import type { Error as ErrorObject } from "../../generated/interfaces/Error.ts";
import type { ErrorDocument } from "../../generated/interfaces/ErrorDocument.ts";
import type { ErrorDetail } from "./interfaces/ErrorDetail.ts";
import { readErrorDetails } from "./readErrorDetails.ts";

/**
 * Turns a `FundusError` into a JSON:API error document: one error object per
 * problem with `status`, `code`, `title` (the reason phrase), `detail`,
 * `source` and the trace id in `meta`.
 */
export function toErrorDocument(error: FundusError, traceId: string): ErrorDocument {
  const details = readErrorDetails(error);
  const problems: readonly ErrorDetail[] = details.errors ?? [
    { detail: error.message, ...(details.source ? { source: details.source } : {}) },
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
