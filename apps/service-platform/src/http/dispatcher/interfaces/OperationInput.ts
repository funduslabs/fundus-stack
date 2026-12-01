import type { OperationInputOf } from "@fundusstack/server";
import type { operations } from "../../../generated/operations.ts";
import type { OperationId } from "../../../generated/interfaces/OperationId.ts";

/**
 * The validated request of an operation, as its handler receives it. Each
 * member is the output of the generated schema, defaults applied.
 */
export type OperationInput<TOperationId extends OperationId> = OperationInputOf<
  (typeof operations)[TOperationId]
>;
