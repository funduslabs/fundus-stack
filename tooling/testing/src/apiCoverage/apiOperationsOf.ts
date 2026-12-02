import type { ApiOperation } from "./interfaces/ApiOperation.ts";
import type { ApiResponse } from "./interfaces/ApiResponse.ts";
import type { OpenApiDocument } from "./interfaces/OpenApiDocument.ts";
import type { OperationObject } from "./interfaces/OperationObject.ts";
import { resolveReference } from "./resolveReference.ts";
import { definitionsOf } from "./definitionsOf.ts";
import { toValidationSchema } from "./toValidationSchema.ts";

/** HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];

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
 * `operationId` or a reference the document cannot resolve fails.
 */
export function apiOperationsOf(document: OpenApiDocument): readonly ApiOperation[] {
  const definitions = definitionsOf(document);
  const responseOf = (value: unknown): ApiResponse => {
    const response = resolveReference(document, value) as ResponseObject;
    return {
      content: Object.fromEntries(
        Object.entries(response.content ?? {})
          .filter(([, media]) => media.schema !== undefined)
          .map(([mediaType, media]) => [
            mediaType,
            {
              ...(toValidationSchema(media.schema) as Readonly<Record<string, unknown>>),
              $defs: definitions,
            },
          ]),
      ),
    };
  };
  return Object.entries(document.paths ?? {})
    .filter(([path]) => !path.startsWith("/_"))
    .flatMap(([path, pathItem]) => {
      const item = resolveReference(document, pathItem) as Readonly<Record<string, unknown>>;
      return METHODS.filter((method) => item[method] !== undefined).map((method): ApiOperation => {
        const operation = item[method] as OperationObject;
        if (operation.operationId === undefined) {
          throw new Error(`${method.toUpperCase()} ${path} has no operationId.`);
        }
        return {
          operationId: operation.operationId,
          method: method.toUpperCase(),
          path,
          responses: Object.fromEntries(
            Object.entries(operation.responses ?? {}).map(([status, response]) => [
              status,
              responseOf(response),
            ]),
          ),
          security: securityOf(operation.security ?? document.security ?? []),
          servers: (operation.servers ?? []).flatMap((server) =>
            server.url === undefined ? [] : [server.url],
          ),
          ...(operation["x-fundus-events"] === undefined ? {} : { events: operation["x-fundus-events"] }),
        };
      });
    });
}

/**
 * The security alternatives of an operation by scheme names; none when an
 * alternative is empty (`{}`), which makes credentials optional.
 */
function securityOf(requirements: readonly Readonly<Record<string, unknown>>[]): string[][] {
  const alternatives = requirements.map((requirement) => Object.keys(requirement));
  return alternatives.some((names) => names.length === 0) ? [] : alternatives;
}
