import type { OperationId } from "../../../generated/interfaces/OperationId.ts";
import type { OperationHandler } from "./OperationHandler.ts";

/**
 * The handler of every operation of the API, keyed by `operationId`. A
 * missing operation is a type error; one not built yet maps to `notImplemented`.
 */
export type OperationHandlers = { readonly [TOperationId in OperationId]: OperationHandler<TOperationId> };
