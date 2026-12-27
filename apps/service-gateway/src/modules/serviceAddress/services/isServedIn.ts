import { attemptSync } from "@fundusstack/platform-sdk/core";
import type { ICandidateOperation } from "../interfaces/ICandidateOperation.ts";
import type { IServicePath } from "../interfaces/IServicePath.ts";
import type { IServicePathSegment } from "../interfaces/IServicePathSegment.ts";

/**
 * Whether the paths of a document serve a method and path. The path is
 * compared as it was sent, segment by segment: another case, encoding or a
 * trailing slash is another path. When several templates may match
 * (`/items/{id}`, `/items/export` and `/items/{id}:cancel`), every one that
 * has the method must be served, because only the service knows which one it
 * takes; for that a template also matches a percent-encoded spelling of its
 * text. `HEAD` counts as `GET`, and `OPTIONS` is served on the path of every
 * served operation.
 *
 * @param paths - The paths of the document.
 * @param request - The method and the raw path.
 * @returns `true` when the operation is served.
 */
export function isServedIn(
  paths: readonly IServicePath[],
  request: { readonly method: string; readonly path: string },
): boolean {
  const sent = request.path.split("/");
  const decoded = attemptSync(() => sent.map(decodeURIComponent));
  if (!decoded.isOk) return false;
  const candidates = paths
    .filter((path) => isMatch(path, sent) || isMatch(path, decoded.value))
    .flatMap((path): ICandidateOperation[] => {
      const isExact = isMatch(path, sent);
      return [...path.operations].map(([method, isServed]) => ({ method, isServed, isExact }));
    });
  const method = request.method.toLowerCase();
  const isDeclared = candidates.some((candidate) => candidate.method === method);
  if (method === "options" && !isDeclared) {
    return candidates.some((candidate) => isMethodServed(candidates, candidate.method));
  }
  return isMethodServed(candidates, method === "head" && !isDeclared ? "get" : method);
}

/** Whether the path is exactly that of an operation of the method, and every one it may be is served. */
function isMethodServed(candidates: readonly ICandidateOperation[], method: string): boolean {
  const sameMethod = candidates.filter((candidate) => candidate.method === method);
  return sameMethod.some(({ isExact }) => isExact) && sameMethod.every(({ isServed }) => isServed);
}

/** Whether the segments of a path fit a template. */
function isMatch(path: IServicePath, segments: readonly string[]): boolean {
  return (
    path.segments.length === segments.length &&
    path.segments.every((segment, index) => isSegmentMatch(segment, segments[index] ?? ""))
  );
}

/** A parameter takes any text but an empty one; a parameter within a text is only checked at both ends. */
function isSegmentMatch(segment: IServicePathSegment, text: string): boolean {
  if (segment.kind === "literal") return text === segment.prefix;
  return text !== "" && text.startsWith(segment.prefix) && text.endsWith(segment.suffix);
}
