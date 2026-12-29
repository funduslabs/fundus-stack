/** A segment with a parameter, as the router writes it: `$id`, `{$id}`, `{-$id}`, with or without text around the braces. */
const PARAMETER = /^(?:\$|.*\{-?\$)(\w*)/u;

/**
 * The pattern of a route as the documentation of an API writes it:
 * `/organization/users/{userId}` for `/organization/users/$userId`, and
 * `{path}` for any address below a route.
 *
 * @param fullPath The full path of the route in the router.
 * @returns The pattern, without a slash at its end.
 */
export function routePatternOf(fullPath: string): string {
  const segments = fullPath.split("/").filter((segment) => segment !== "");
  return `/${segments.map(patternOfSegment).join("/")}`;
}

/** A segment of the pattern: a parameter in braces, any other segment as it is. */
function patternOfSegment(segment: string): string {
  const [, name] = PARAMETER.exec(segment) ?? [];
  if (name === undefined) return segment;
  return `{${name === "" ? "path" : name}}`;
}
