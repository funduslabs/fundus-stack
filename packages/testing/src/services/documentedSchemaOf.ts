import { z } from "zod";
import type { IApiResponse } from "../interfaces/IApiResponse.ts";
import { useBuiltSchemas } from "../clients/useBuiltSchemas.ts";

/**
 * The zod schema of a documented response body for the media type the
 * response declared (parameters such as `charset` ignored), or else of its
 * first one; `undefined` when the response documents no body.
 */
export function documentedSchemaOf(
  response: IApiResponse,
  contentType: string | undefined,
): z.ZodType | undefined {
  const mediaType = contentType?.split(";")[0]?.trim().toLowerCase() ?? "";
  const jsonSchema = response.content[mediaType] ?? Object.values(response.content)[0];
  if (jsonSchema === undefined) return undefined;
  const cached = useBuiltSchemas().get(jsonSchema);
  if (cached !== undefined) return cached;
  const schema = z.fromJSONSchema(jsonSchema);
  useBuiltSchemas().set(jsonSchema, schema);
  return schema;
}
