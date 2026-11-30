/**
 * One segment of a path template: a literal, a parameter (`{id}`), or a
 * trailing parameter named `…Path` that takes the rest of the path, slashes
 * included (`{resourcePath}`).
 */
export type RouteSegment =
  | { readonly kind: "literal"; readonly value: string }
  | { readonly kind: "parameter"; readonly name: string }
  | { readonly kind: "rest"; readonly name: string };
