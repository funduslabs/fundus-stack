import type { IncomingMessage } from "node:http";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { parseJsonObject } from "./parseJsonObject.ts";
import { readBody } from "./readBody.ts";

/** The media type of JSON:API documents. */
const JSON_API = "application/vnd.api+json";

/**
 * Reads the `data.attributes` of a JSON:API request document whose
 * `data.type` is `type`, as the platform's `readValidatedRequestBody` does:
 * `415` (`source.header` `Content-Type`) for another media type, `400` with
 * `source.pointer` for a body that is not such a document. `text` is the
 * whole body.
 *
 * @param request - The incoming request whose body is read.
 * @param type - The resource type `data.type` must name.
 * @returns The body text and its attributes, or `unsupported_media_type` or `invalid_request`.
 */
export async function readAttributes(
  request: IncomingMessage,
  type: string,
): Promise<IResult<{ readonly text: string; readonly attributes: Record<string, unknown> }, IFakeError>> {
  const text = await readBody(request);
  const essence = (request.headers["content-type"] ?? "").split(";")[0]?.trim().toLowerCase();
  if (text !== "" && essence !== JSON_API) {
    return err({
      code: "unsupported_media_type",
      detail: `The request body must be ${JSON_API}.`,
      source: { header: "Content-Type" },
    });
  }
  const document = parseJsonObject(text);
  if (!document.isOk) return document;
  const data = member(document.value, "data", "/data");
  if (!data.isOk) return data;
  if (data.value["type"] !== type) return err(invalid("/data/type", `data.type must be ${type}.`));
  const attributes = member(data.value, "attributes", "/data/attributes");
  return attributes.isOk ? ok({ text, attributes: attributes.value }) : attributes;
}

/** An object member of a document; `400` at `pointer` when it is none. */
function member(
  of: Record<string, unknown>,
  name: string,
  pointer: string,
): IResult<Record<string, unknown>, IFakeError> {
  const value = of[name];
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return err(invalid(pointer, `${name} must be an object.`));
  }
  return ok(value as Record<string, unknown>);
}

/** `400` `invalid_request` at a pointer. */
function invalid(pointer: string, detail: string): IFakeError {
  return { code: "invalid_request", detail, source: { pointer } };
}
