import type { IType } from "./IType.ts";

/** What `load` of a plugin of a `value` extension point returns. */
export type IValueOf<TPoint> = TPoint extends { readonly value: IType<infer TValue> } ? TValue : never;
