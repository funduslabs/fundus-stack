import type { OpenApiDocument } from "./interfaces/OpenApiDocument.ts";

/** A local reference to a component, `#/components/<kind>/<name>`. */
const COMPONENT_REFERENCE = /^#\/components\/([^/]+)\/([^/]+)$/;

/**
 * Follows `$ref`s to shared components until it reaches the object itself.
 * Throws on a reference the document cannot resolve, so a response that
 * points to a missing component fails the gate instead of counting.
 */
export function resolveReference(document: OpenApiDocument, value: unknown): unknown {
  let current = value;
  for (let depth = 0; depth < 10; depth++) {
    const reference = (current as { readonly $ref?: unknown } | undefined)?.$ref;
    if (typeof reference !== "string") return current;
    const [, kind = "", name = ""] = COMPONENT_REFERENCE.exec(reference) ?? [];
    current = document.components?.[kind]?.[name];
    if (current === undefined) throw new Error(`The OpenAPI document cannot resolve ${reference}.`);
  }
  throw new Error("The OpenAPI document has a cycle of $refs.");
}
