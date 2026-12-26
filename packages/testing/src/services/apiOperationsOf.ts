import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IOpenApiDocument } from "../interfaces/IOpenApiDocument.ts";
import { definitionsOf } from "./definitionsOf.ts";
import { pathOperationsOf } from "./pathOperationsOf.ts";

/**
 * The operations of a service's OpenAPI document with their documented
 * responses, effective security requirements (the document's when the
 * operation states none), servers and declared events. Leaves out Nitro's own paths and component carriers (every
 * path starting with `/_`), as the snapshot does; every
 * other path Nitro lists is a route of the service and must be an
 * operation, so a route without `defineRouteMeta` fails here. `$ref`s of path items and responses are
 * resolved, response schemas made self-contained (`toValidationSchema`); an operation without
 * `operationId` or a reference the document cannot resolve is `invalid_config`.
 *
 * @param document - The service's OpenAPI document, as the service exports it.
 * @returns The operations, or `invalid_config` for an operation or reference the document gets wrong.
 */
export function apiOperationsOf(
  document: IOpenApiDocument,
): IResult<readonly IApiOperation[], IError<"invalid_config">> {
  const definitions = definitionsOf(document);
  if (!definitions.isOk) return definitions;
  const operations: IApiOperation[] = [];
  for (const [path, pathItem] of Object.entries(document.paths ?? {})) {
    if (path.startsWith("/_")) continue;
    const read = pathOperationsOf({ document, definitions: definitions.value, path, pathItem });
    if (!read.isOk) return read;
    operations.push(...read.value);
  }
  return ok(operations);
}
