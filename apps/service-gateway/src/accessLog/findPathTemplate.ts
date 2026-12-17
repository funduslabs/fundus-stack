import type { PathTemplate } from "./interfaces/PathTemplate.ts";

/**
 * The first template a path matches, segment by segment: a parameter
 * matches any segment but an empty one. A trailing slash is ignored.
 */
export function findPathTemplate(templates: readonly PathTemplate[], path: string): string | undefined {
  const segments = path.replace(/(?<=.)\/$/u, "").split("/");
  return templates.find(
    (candidate) =>
      candidate.segments.length === segments.length &&
      candidate.segments.every((segment, index) =>
        segment === undefined ? segments[index] !== "" : segment === segments[index],
      ),
  )?.template;
}
