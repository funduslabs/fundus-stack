import type { OperationDefinition } from "../../generated/interfaces/OperationDefinition.ts";
import type { CompiledRoute } from "./interfaces/CompiledRoute.ts";
import type { RouteSegment } from "./interfaces/RouteSegment.ts";

const PARAMETER_PATTERN = /^\{(\w+)\}$/;

/**
 * Turns the generated route table into routes for matching: one route per
 * operation and server path prefix (`/api/platform/v1`, or none for
 * `/.well-known/*`), sorted so that literal segments win over parameters.
 */
export function compileRoutes(operations: Readonly<Record<string, OperationDefinition>>): CompiledRoute[] {
  const routes: CompiledRoute[] = [];
  for (const operation of Object.values(operations)) {
    for (const prefix of new Set(operation.servers.map(serverPathPrefix))) {
      const template = `${prefix}${operation.path}`;
      routes.push({ operation, template, segments: splitTemplate(template) });
    }
  }
  return routes.toSorted(compareSpecificity);
}

/** The path of a server URL without a trailing slash, e.g. `/api/platform/v1` or an empty string. */
function serverPathPrefix(server: string): string {
  const pathname = new URL(server.replaceAll(/\{\w+\}/g, "host")).pathname;
  return pathname.replace(/\/$/, "");
}

/** Splits a path template into literal, parameter and rest segments. */
function splitTemplate(template: string): RouteSegment[] {
  const parts = template.split("/").slice(1);
  return parts.map((part, index): RouteSegment => {
    const name = PARAMETER_PATTERN.exec(part)?.[1];
    if (name === undefined) return { kind: "literal", value: part };
    const isLast = index === parts.length - 1;
    return isLast && name.endsWith("Path") ? { kind: "rest", name } : { kind: "parameter", name };
  });
}

/** Orders routes segment by segment: literal before parameter before rest, then shorter first. */
function compareSpecificity(left: CompiledRoute, right: CompiledRoute): number {
  const length = Math.min(left.segments.length, right.segments.length);
  for (let index = 0; index < length; index++) {
    const difference = segmentRank(left.segments[index]) - segmentRank(right.segments[index]);
    if (difference !== 0) return difference;
  }
  return left.segments.length - right.segments.length;
}

/** Rank of a segment kind for sorting; lower is more specific. */
function segmentRank(segment: RouteSegment | undefined): number {
  if (segment?.kind === "literal") return 0;
  if (segment?.kind === "parameter") return 1;
  return 2;
}
