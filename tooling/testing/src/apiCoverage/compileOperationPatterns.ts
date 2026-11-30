import type { OperationDefinition } from "@fundusstack/server";
import type { OperationPattern } from "./interfaces/OperationPattern.ts";

/** A path parameter `{name}`. */
const PARAMETER = /^\{(\w+)\}$/;

/**
 * Turns every operation and server of the route table into a regular
 * expression over the full request path: the server's path prefix
 * (`/api/platform/v1`, or none for `/.well-known/*`), then the template with
 * `{name}` as one segment, and a trailing `{…Path}` as the rest of the path.
 * Sorted so that literal segments win over parameters.
 */
export function compileOperationPatterns(
  operations: Readonly<Record<string, OperationDefinition>>,
): readonly OperationPattern[] {
  return Object.values(operations)
    .flatMap((operation) =>
      operation.servers.map((server) => {
        const prefix = new URL(server.replaceAll(/\{\w+\}/g, "host")).pathname.replace(/\/$/, "");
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
          pattern: new RegExp(`^${prefix}/${source}$`),
          literalSegments: segments.filter((segment) => !PARAMETER.test(segment)).length,
        };
      }),
    )
    .toSorted((left, right) => right.literalSegments - left.literalSegments);
}
