import type { IOpenApiDocument } from "./IOpenApiDocument.ts";

/** What the operations of one OpenAPI document are read with: the document and its `$defs`. */
export interface IOpenApiContext {
  /** The OpenAPI document whose components the references point to. */
  readonly document: IOpenApiDocument;
  /** The `$defs` of every response schema, from `definitionsOf`. */
  readonly definitions: Readonly<Record<string, unknown>>;
}
