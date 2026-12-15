import type { OpenApiDocument } from "./interfaces/OpenApiDocument.ts";
import { toValidationSchema } from "./toValidationSchema.ts";

/** A reference into a shared schema after `toValidationSchema`: `#/$defs/<name>~1<pointer>`. */
const NESTED_REFERENCE = /"\$ref":"#\/\$defs\/([^"~]+(?:~1[^"]+)+)"/g;

/**
 * The `$defs` for the response schemas of a document: its shared schemas
 * converted with `toValidationSchema`, plus one definition for every
 * reference into a shared schema (`EventEnvelope/properties/actor`), which
 * `z.fromJSONSchema` cannot follow by itself.
 */
export function definitionsOf(document: OpenApiDocument): Readonly<Record<string, unknown>> {
  const definitions = toValidationSchema(document.components?.schemas ?? {}) as Record<string, unknown>;
  const text = JSON.stringify([definitions, document.paths]);
  for (const [, encoded = ""] of text.matchAll(NESTED_REFERENCE)) {
    const pointer = encoded.split("~1");
    const target = pointer.reduce<unknown>(
      (current, segment) =>
        (current as Record<string, unknown> | undefined)?.[segment === "oneOf" ? "anyOf" : segment],
      definitions,
    );
    if (target === undefined)
      throw new Error(`The OpenAPI document cannot resolve #/components/schemas/${pointer.join("/")}.`);
    definitions[pointer.join("/")] = target;
  }
  return definitions;
}
