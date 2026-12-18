import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { ApiOperation } from "../interfaces/ApiOperation.ts";
import type { ApiResponse } from "../interfaces/ApiResponse.ts";
import type { OpenApiDocument } from "../interfaces/OpenApiDocument.ts";
import type { OperationObject } from "../interfaces/OperationObject.ts";
import { resolveReference } from "./resolveReference.ts";
import { definitionsOf } from "./definitionsOf.ts";
import { toValidationSchema } from "../schemas/toValidationSchema.ts";

/** HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"] as const;

/** The parts of a response object read here. */
interface ResponseObject {
  readonly content?: Readonly<Record<string, { readonly schema?: unknown }>>;
}

/**
 * The operations of a service's OpenAPI document with their documented
 * responses, effective security requirements (the document's when the
 * operation states none), servers and declared events. Leaves out Nitro's own paths and component carriers (every
 * path starting with `/_`), as the snapshot does (ADR G-0013 §1.7); every
 * other path Nitro lists is a route of the service and must be an
 * operation, so a route without `defineRouteMeta` fails here. `$ref`s of path items and responses are
 * resolved, response schemas made self-contained (`toValidationSchema`); an operation without
 * `operationId` or a reference the document cannot resolve is `invalid_config`.
 */
export function apiOperationsOf(
  document: OpenApiDocument,
): IResult<readonly ApiOperation[], IError<"invalid_config">> {
  const definitions = definitionsOf(document);
  if (!definitions.isOk) return definitions;
  const responseOf = (value: unknown): IResult<ApiResponse, IError<"invalid_config">> => {
    const resolved = resolveReference(document, value);
    if (!resolved.isOk) return resolved;
    const response = resolved.value as ResponseObject;
    return ok({
      content: Object.fromEntries(
        Object.entries(response.content ?? {})
          .filter(([, media]) => media.schema !== undefined)
          .map(([mediaType, media]) => [
            mediaType,
            {
              ...(toValidationSchema(media.schema) as Readonly<Record<string, unknown>>),
              $defs: definitions.value,
            },
          ]),
      ),
    });
  };
  const operations: ApiOperation[] = [];
  for (const [path, pathItem] of Object.entries(document.paths ?? {})) {
    if (path.startsWith("/_")) continue;
    const resolved = resolveReference(document, pathItem);
    if (!resolved.isOk) return resolved;
    const item = resolved.value as Readonly<Record<string, unknown>>;
    for (const method of METHODS.filter((name) => item[name] !== undefined)) {
      const operation = item[method] as OperationObject;
      if (operation.operationId === undefined) {
        return err({ code: "invalid_config", detail: `${method.toUpperCase()} ${path} has no operationId.` });
      }
      const responses: Record<string, ApiResponse> = {};
      for (const [status, response] of Object.entries(operation.responses ?? {})) {
        const read = responseOf(response);
        if (!read.isOk) return read;
        responses[status] = read.value;
      }
      operations.push({
        operationId: operation.operationId,
        method: method.toUpperCase(),
        path,
        responses,
        security: securityOf(operation.security ?? document.security ?? []),
        servers: (operation.servers ?? []).flatMap((server) =>
          server.url === undefined ? [] : [server.url],
        ),
        ...(operation["x-fundus-events"] === undefined ? {} : { events: operation["x-fundus-events"] }),
      });
    }
  }
  return ok(operations);
}

/**
 * The security alternatives of an operation by scheme names; none when an
 * alternative is empty (`{}`), which makes credentials optional.
 */
function securityOf(requirements: readonly Readonly<Record<string, unknown>>[]): string[][] {
  const alternatives = requirements.map((requirement) => Object.keys(requirement));
  return alternatives.some((names) => names.length === 0) ? [] : alternatives;
}
