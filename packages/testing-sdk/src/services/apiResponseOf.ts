import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import { ok } from "@fundusstack/platform-sdk/core";
import type { IApiResponse } from "../interfaces/IApiResponse.ts";
import type { IOpenApiContext } from "../interfaces/IOpenApiContext.ts";
import { toValidationSchema } from "../schemas/toValidationSchema.ts";
import { isJsonObject } from "./isJsonObject.ts";
import { objectMembersOf } from "./objectMembersOf.ts";
import { resolveReference } from "./resolveReference.ts";

/**
 * One documented response of an operation, `$ref`s resolved, with a
 * self-contained schema (`toValidationSchema`, the document's `$defs`) per
 * media type that has one.
 *
 * @param context - The OpenAPI document and its `$defs`.
 * @param value - The response object, possibly a `$ref`.
 * @returns The response, or `invalid_config` for a reference the document cannot resolve.
 */
export function apiResponseOf(
  context: IOpenApiContext,
  value: unknown,
): IResult<IApiResponse, IError<"invalid_config">> {
  const resolved = resolveReference(context.document, value);
  if (!resolved.isOk) return resolved;
  const content = isJsonObject(resolved.value) ? resolved.value["content"] : undefined;
  return ok({
    content: Object.fromEntries(
      Object.entries(objectMembersOf(content))
        .filter(([, media]) => media["schema"] !== undefined)
        .map(([mediaType, media]) => {
          const schema = toValidationSchema(media["schema"]);
          return [
            mediaType,
            { ...(typeof schema === "object" && schema !== null ? schema : {}), $defs: context.definitions },
          ];
        }),
    ),
  });
}
