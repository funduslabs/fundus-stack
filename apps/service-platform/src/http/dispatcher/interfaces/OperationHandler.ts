import type { OperationId } from "../../../generated/interfaces/OperationId.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { OperationInput } from "./OperationInput.ts";
import type { OperationResult } from "./OperationResult.ts";

/**
 * The handler of one operation: reads the validated input, calls one service
 * and returns the result. Errors are thrown as `FundusError`.
 */
export type OperationHandler<TOperationId extends OperationId> = (
  context: RequestContext,
  input: OperationInput<TOperationId>,
) => Promise<OperationResult>;
