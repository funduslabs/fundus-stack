import type { IPathTemplate } from "./interfaces/IPathTemplate.ts";

/**
 * The first template a path matches, segment by segment: a parameter
 * matches any segment but an empty one. A trailing slash is ignored.
 *
 * @param templates - The templates of an OpenAPI document, the most specific first.
 * @param path - The path of the request, without its query.
 * @returns The matching template, or `undefined` when none matches.
 */
export function findPathTemplate(templates: readonly IPathTemplate[], path: string): string | undefined {
  const segments = path.replace(/(?<=.)\/$/u, "").split("/");
  return templates.find(
    (candidate) =>
      candidate.segments.length === segments.length &&
      candidate.segments.every((segment, index) =>
        segment === undefined ? segments[index] !== "" : segment === segments[index],
      ),
  )?.template;
}
