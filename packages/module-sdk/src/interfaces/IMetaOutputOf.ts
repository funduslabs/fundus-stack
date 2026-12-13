import type { IStandardSchema } from "./IStandardSchema.ts";

/** The `meta` `usePlugin` returns for `TPoint`: the output type of its schema. */
export type IMetaOutputOf<TPoint> = TPoint extends { readonly meta: IStandardSchema<unknown, infer TOutput> }
  ? TOutput
  : undefined;
