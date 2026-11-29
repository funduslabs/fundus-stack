import type { z } from "zod";
import type { operations } from "../../../generated/operations.ts";
import type { OperationId } from "../../../generated/interfaces/OperationId.ts";

/** The route table entry of one operation. */
type Operation<TOperationId extends OperationId> = (typeof operations)[TOperationId];

/** Output of the parameter schema `TKey` of an operation, or `undefined` when it has none. */
type ParametersOf<TOperation, TKey extends string> = TOperation extends {
  readonly [Key in TKey]: infer TSchema extends z.ZodType;
}
  ? z.output<TSchema>
  : undefined;

/** Output of the request body schema of an operation, or `undefined` when it takes no body. */
type BodyOf<TOperation> = TOperation extends {
  readonly requestBody: { readonly schema: infer TSchema extends z.ZodType };
}
  ? z.output<TSchema>
  : undefined;

/**
 * The validated request of an operation, as its handler receives it. Each
 * member is the output of the generated schema, defaults applied.
 */
export interface OperationInput<TOperationId extends OperationId> {
  /** Path parameters by name. */
  readonly path: ParametersOf<Operation<TOperationId>, "pathParameters">;
  /** Query parameters, keys as written (`page[size]`). */
  readonly query: ParametersOf<Operation<TOperationId>, "queryParameters">;
  /** The documented request headers, keys lower-cased. */
  readonly headers: ParametersOf<Operation<TOperationId>, "headerParameters">;
  /** The parsed request body. */
  readonly body: BodyOf<Operation<TOperationId>>;
}
