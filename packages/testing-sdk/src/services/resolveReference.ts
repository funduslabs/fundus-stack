import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOpenApiDocument } from "../interfaces/IOpenApiDocument.ts";
import { fieldOf } from "./fieldOf.ts";

/** A local reference to a component, `#/components/<kind>/<name>`. */
const COMPONENT_REFERENCE = /^#\/components\/([^/]+)\/([^/]+)$/;

/**
 * Follows `$ref`s to shared components until it reaches the object itself.
 * `invalid_config` for a reference the document cannot resolve, so a
 * response that points to a missing component fails the gate instead of
 * counting.
 *
 * @param document - The OpenAPI document whose components the references point to.
 * @param value - The object to resolve, which may be a `$ref` itself.
 * @returns The object the references lead to, or `invalid_config` for a missing component or a cycle.
 */
export function resolveReference(
  document: IOpenApiDocument,
  value: unknown,
): IResult<unknown, IError<"invalid_config">> {
  let current = value;
  for (let depth = 0; depth < 10; depth++) {
    const reference = fieldOf(current, "$ref");
    if (typeof reference !== "string") return ok(current);
    const [, kind = "", name = ""] = COMPONENT_REFERENCE.exec(reference) ?? [];
    current = document.components?.[kind]?.[name];
    if (current === undefined) {
      return err({ code: "invalid_config", detail: `The OpenAPI document cannot resolve ${reference}.` });
    }
  }
  return err({ code: "invalid_config", detail: "The OpenAPI document has a cycle of $refs." });
}
