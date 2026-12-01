import { z } from "zod";
import type { ApiResponse } from "./interfaces/ApiResponse.ts";

/** zod schemas already built, by the JSON Schema they come from. */
const built = new WeakMap<object, z.ZodType>();

/**
 * The zod schema of a documented response body for the media type the
 * response declared (parameters such as `charset` ignored), or else of its
 * first one; `undefined` when the response documents no body.
 */
export function documentedSchemaOf(
  response: ApiResponse,
  contentType: string | undefined,
): z.ZodType | undefined {
  const mediaType = contentType?.split(";")[0]?.trim().toLowerCase() ?? "";
  const jsonSchema = response.content[mediaType] ?? Object.values(response.content)[0];
  if (jsonSchema === undefined) return undefined;
  const cached = built.get(jsonSchema);
  if (cached !== undefined) return cached;
  const schema = z.fromJSONSchema(jsonSchema as z.core.JSONSchema.JSONSchema);
  built.set(jsonSchema, schema);
  return schema;
}
