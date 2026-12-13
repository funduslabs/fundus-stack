import type { IType } from "./IType.ts";

/** The props a `component` extension point passes; none without `props`. */
export type IPropsOf<TPoint> = TPoint extends { readonly props: IType<infer TProps> }
  ? TProps
  : Record<string, never>;
