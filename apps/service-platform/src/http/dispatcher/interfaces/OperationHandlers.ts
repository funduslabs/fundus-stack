import type { OperationId } from "../../../generated/interfaces/OperationId.ts";
import type { OperationHandler } from "./OperationHandler.ts";

/**
 * The handler of every operation of the API, keyed by `operationId`. A
 * missing operation is a type error, so every operation has its handler.
 */
export type OperationHandlers = { readonly [TOperationId in OperationId]: OperationHandler<TOperationId> };
