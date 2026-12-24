import type { IServicePath } from "../interfaces/IServicePath.ts";

/**
 * Whether the paths of a document serve a method and path. The path is
 * compared as it was sent, segment by segment: another case, encoding or a
 * trailing slash is another path. When several templates match
 * (`/items/{id}` and `/items/export`), every one that has the method must be
 * served, because only the service knows which one it takes. `HEAD` counts as
 * `GET`, and `OPTIONS` is served on the path of every served operation.
 *
 * @param paths - The paths of the document.
 * @param request - The method and the raw path.
 * @returns `true` when the operation is served.
 */
export function isServedIn(
  paths: readonly IServicePath[],
  request: { readonly method: string; readonly path: string },
): boolean {
  const segments = request.path.split("/");
  const operations = paths
    .filter((candidate) => isMatch(candidate, segments))
    .flatMap((candidate) => [...candidate.operations]);
  const method = request.method.toLowerCase();
  const isDeclared = operations.some(([name]) => name === method);
  if (method === "options" && !isDeclared)
    return operations.some(([name]) => isMethodServed(operations, name));
  return isMethodServed(operations, method === "head" && !isDeclared ? "get" : method);
}

/** Whether there is an operation of the method, and every one is served. */
function isMethodServed(operations: readonly (readonly [string, boolean])[], method: string): boolean {
  const candidates = operations.filter(([name]) => name === method);
  return candidates.length > 0 && candidates.every(([, isServed]) => isServed);
}

/** Whether the segments of a path fit a template; a parameter takes any segment but an empty one. */
function isMatch(path: IServicePath, segments: readonly string[]): boolean {
  return (
    path.segments.length === segments.length &&
    path.segments.every((segment, index) =>
      segment === undefined ? segments[index] !== "" : segment === segments[index],
    )
  );
}
