import type { IncomingMessage } from "node:http";
import { FundusError } from "@fundusstack/core";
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
 */
export async function readAttributes(
  request: IncomingMessage,
  type: string,
): Promise<{ readonly text: string; readonly attributes: Record<string, unknown> }> {
  const text = await readBody(request);
  const essence = (request.headers["content-type"] ?? "").split(";")[0]?.trim().toLowerCase();
  if (text !== "" && essence !== JSON_API) {
    throw new FundusError("unsupported_media_type", `The request body must be ${JSON_API}.`, {
      status: 415,
      details: { source: { header: "Content-Type" } },
    });
  }
  const data = member(parseJsonObject(text), "data", "/data");
  if (data["type"] !== type) throw invalid("/data/type", `data.type must be ${type}.`);
  return { text, attributes: member(data, "attributes", "/data/attributes") };
}

/** An object member of a document; `400` at `pointer` when it is none. */
function member(of: Record<string, unknown>, name: string, pointer: string): Record<string, unknown> {
  const value = of[name];
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw invalid(pointer, `${name} must be an object.`);
  }
  return value as Record<string, unknown>;
}

/** `400` `invalid_request` at a pointer. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("invalid_request", detail, { status: 400, details: { source: { pointer } } });
}
