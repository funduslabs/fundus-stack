import type { IOpenApiContext } from "./IOpenApiContext.ts";
import type { IOperationObject } from "./IOperationObject.ts";

/** One operation of a path item that `apiOperationOf` reads. */
export interface IApiOperationOfArgs extends IOpenApiContext {
  /** The path template of the path item. */
  readonly path: string;
  /** The HTTP method in lower case, as the path item names it. */
  readonly method: string;
  /** The operation object. */
  readonly operation: IOperationObject;
}
