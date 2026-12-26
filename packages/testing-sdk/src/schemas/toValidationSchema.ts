/** References to shared schemas of an OpenAPI document. */
const COMPONENT_SCHEMAS = "#/components/schemas/";

/**
 * Returns a copy of a schema of an OpenAPI document that `z.fromJSONSchema`
 * can validate with the document's shared schemas as `$defs`:
 * `#/components/schemas/<name>` reads `#/$defs/<name>`, and a reference
 * into a shared schema (`#/components/schemas/<name>/properties/actor`)
 * reads `#/$defs/<name>~1properties~1actor`, a definition of its own
 * (`definitionsOf` adds it). `oneOf` is checked as `anyOf`, like the
 * service's own zod schemas (`z.union`), so overlapping members pass.
 *
 * @param value - The schema, or any part of it, as read from the document.
 * @returns The copy with rewritten references and `anyOf` for `oneOf`.
 */
export function toValidationSchema(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toValidationSchema);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, member]) => {
      if (key === "$ref" && typeof member === "string" && member.startsWith(COMPONENT_SCHEMAS)) {
        return [key, `#/$defs/${member.slice(COMPONENT_SCHEMAS.length).replaceAll("/", "~1")}`];
      }
      return [key === "oneOf" ? "anyOf" : key, toValidationSchema(member)];
    }),
  );
}
