import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOpenApiDocument } from "../interfaces/IOpenApiDocument.ts";
import { toValidationSchema } from "../schemas/toValidationSchema.ts";
import { fieldOf } from "./fieldOf.ts";
import { isJsonObject } from "./isJsonObject.ts";

/** A reference into a shared schema after `toValidationSchema`: `#/$defs/<name>~1<pointer>`. */
const NESTED_REFERENCE = /"\$ref":"#\/\$defs\/([^"~]+(?:~1[^"]+)+)"/g;

/**
 * The `$defs` for the response schemas of a document: its shared schemas
 * converted with `toValidationSchema`, plus one definition for every
 * reference into a shared schema (`EventEnvelope/properties/actor`), which
 * `z.fromJSONSchema` cannot follow by itself. `invalid_config` for such a
 * reference that points nowhere.
 *
 * @param document - The OpenAPI document whose shared schemas are converted.
 * @returns The definitions by name, or `invalid_config` for a reference that points nowhere.
 */
export function definitionsOf(
  document: IOpenApiDocument,
): IResult<Readonly<Record<string, unknown>>, IError<"invalid_config">> {
  const converted = toValidationSchema(document.components?.schemas ?? {});
  const definitions: Record<string, unknown> = isJsonObject(converted) ? converted : {};
  const text = JSON.stringify([definitions, document.paths]);
  for (const [, encoded = ""] of text.matchAll(NESTED_REFERENCE)) {
    const pointer = encoded.split("~1");
    const target = pointer.reduce<unknown>(
      (current, segment) => fieldOf(current, segment === "oneOf" ? "anyOf" : segment),
      definitions,
    );
    if (target === undefined) {
      return err({
        code: "invalid_config",
        detail: `The OpenAPI document cannot resolve #/components/schemas/${pointer.join("/")}.`,
      });
    }
    definitions[pointer.join("/")] = target;
  }
  return ok(definitions);
}
