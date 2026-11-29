import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import type { OperationResult } from "./interfaces/OperationResult.ts";

/**
 * The handler of every operation that is not built yet: `501`
 * `not_implemented`. The coverage gate reports operations that still use it.
 */
export async function notImplemented(context: RequestContext, _input: unknown): Promise<OperationResult> {
  throw new FundusError(
    "not_implemented",
    `${context.operation?.operationId ?? "This operation"} is not implemented yet.`,
    {
      status: 501,
    },
  );
}
