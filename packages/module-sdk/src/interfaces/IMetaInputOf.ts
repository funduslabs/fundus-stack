import type { IStandardSchema } from "./IStandardSchema.ts";

/** The `meta` a plugin of `TPoint` writes: the input type of its schema. */
export type IMetaInputOf<TPoint> = TPoint extends { readonly meta: IStandardSchema<infer TInput, unknown> }
  ? TInput
  : undefined;
