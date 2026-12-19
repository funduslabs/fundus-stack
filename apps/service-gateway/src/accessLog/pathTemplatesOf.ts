import { z } from "zod";
import type { IPathTemplate } from "./interfaces/IPathTemplate.ts";

/** The part of an OpenAPI document the access log reads. */
const documentSchema = z.looseObject({ paths: z.record(z.string(), z.unknown()) });

/**
 * The paths of an OpenAPI document, the most specific first.
 *
 * @param document - The parsed JSON of the document; one without `paths` throws a `ZodError`.
 * @returns The path templates, split into segments with `undefined` for a parameter.
 */
export function pathTemplatesOf(document: unknown): readonly IPathTemplate[] {
  return Object.keys(documentSchema.parse(document).paths)
    .map((template) => ({
      template,
      segments: template.split("/").map((segment) => (segment.startsWith("{") ? undefined : segment)),
    }))
    .toSorted((left, right) => parametersOf(left.segments) - parametersOf(right.segments));
}

/** How many segments of a template are parameters. */
function parametersOf(segments: readonly (string | undefined)[]): number {
  return segments.filter((segment) => segment === undefined).length;
}
