import type { IOpenApiContext } from "./IOpenApiContext.ts";

/** One path item of an OpenAPI document whose operations `pathOperationsOf` reads. */
export interface IPathOperationsOfArgs extends IOpenApiContext {
  /** The path template. */
  readonly path: string;
  /** The path item, possibly a `$ref`. */
  readonly pathItem: unknown;
}
