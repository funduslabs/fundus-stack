import type { z } from "zod";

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
 * The validated request of an operation of a generated route table
 * (`(typeof operations)[operationId]`), as its handler receives it. Each
 * member is the output of the generated schema, defaults applied.
 */
export interface OperationInputOf<TOperation> {
  /** Path parameters by name. */
  readonly path: ParametersOf<TOperation, "pathParameters">;
  /** Query parameters, keys as written (`page[size]`). */
  readonly query: ParametersOf<TOperation, "queryParameters">;
  /** The documented request headers, keys lower-cased. */
  readonly headers: ParametersOf<TOperation, "headerParameters">;
  /** The parsed request body. */
  readonly body: BodyOf<TOperation>;
}
