import type { IPlatformOperation } from "./IPlatformOperation.ts";

/** One path of the platform's OpenAPI document. */
export interface IOperationTemplate {
  /** The segments of the path template; `undefined` where it has a parameter. */
  readonly segments: readonly (string | undefined)[];
  /** Its operations, by method (lower case). */
  readonly methods: ReadonlyMap<string, IPlatformOperation>;
}
