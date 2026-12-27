import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IOperationPattern } from "../interfaces/IOperationPattern.ts";

/** A path parameter `{name}`. */
const PARAMETER = /^\{(\w+)\}$/;

/**
 * Turns every operation into a regular expression over the request path:
 * the path template of the document (servers are host only, so the
 * template is the full path), with `{name}` as one segment and a trailing
 * `{…Path}` (a Nitro `[...name]` route) as the rest of the path. Sorted so
 * that literal segments win over parameters.
 *
 * @param operations - The operations of the OpenAPI document.
 * @returns One pattern per operation, literal segments first.
 */
export function compileOperationPatterns(operations: readonly IApiOperation[]): readonly IOperationPattern[] {
  return operations
    .map((operation) => {
      const segments = operation.path.split("/").filter((segment) => segment !== "");
      const source = segments
        .map((segment, index) => {
          const name = PARAMETER.exec(segment)?.[1];
          if (name === undefined) return segment.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return index === segments.length - 1 && name.endsWith("Path") ? ".+" : "[^/]+";
        })
        .join("/");
      return {
        operation,
        pattern: new RegExp(`^/${source}$`),
        literalSegments: segments.filter((segment) => !PARAMETER.test(segment)).length,
      };
    })
    .toSorted((left, right) => right.literalSegments - left.literalSegments);
}
