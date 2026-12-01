import { FundusError } from "@fundusstack/core";
import type { H3Event } from "h3";
import type { z } from "zod";
import { createValidationError } from "../jsonApi/createValidationError.ts";
import { hasOnlyJsonApiParameters } from "../jsonApi/hasOnlyJsonApiParameters.ts";
import { jsonApiMediaType } from "../jsonApi/jsonApiMediaType.ts";
import { parseMediaType } from "../jsonApi/parseMediaType.ts";
import { findRequestState } from "./findRequestState.ts";
import type { RequestBodyValidationInput } from "./interfaces/RequestBodyValidationInput.ts";

/** The media type of HTML and OAuth forms. */
const FORM_MEDIA_TYPE = "application/x-www-form-urlencoded";

/**
 * Reads the request body of a file route: `415` for another media type (or
 * JSON:API with parameters other than `ext`/`profile`), `400` for a missing
 * required body, malformed JSON or a document that does not match the
 * schema (one error per issue with `source.pointer`, or the error
 * `validationError` chooses, e.g. the OAuth error codes the RFCs
 * prescribe). Forms are read as one string per field; an empty body is
 * `undefined` when the schema accepts it. h3's `readValidatedBody` is not
 * used because it has no media type check and answers malformed JSON in
 * its own format.
 */
export async function readValidatedRequestBody<TOutput>(
  event: H3Event,
  input: RequestBodyValidationInput<z.ZodType<TOutput>>,
): Promise<TOutput> {
  const text = await event.req.text();
  if (text === "") return readEmptyBody(input.schema);
  checkContentType(event.req.headers.get("content-type"), input.contentType);
  const body = parseBody(text, input.contentType);
  const result = await input.schema.safeParseAsync(body);
  if (result.success) return result.data;
  const { issues } = result.error;
  throw (
    input.validationError?.({ operationId: findRequestState(event)?.operationId, body, issues }) ??
    createValidationError({ issues, location: "body" })
  );
}

/** An empty body is fine for a schema that accepts `undefined` and a `400` otherwise. */
function readEmptyBody<TOutput>(schema: z.ZodType<TOutput>): TOutput {
  const result = schema.safeParse(undefined);
  if (result.success) return result.data;
  throw new FundusError("invalid_request", "This operation requires a request body.", {
    status: 400,
    details: { source: { pointer: "" } },
  });
}

/** Throws `415` unless the `Content-Type` is the documented media type. */
function checkContentType(contentType: string | null, expected: string): void {
  const sent = parseMediaType(contentType ?? "").essence;
  const matches =
    sent === expected && (expected !== jsonApiMediaType || hasOnlyJsonApiParameters(contentType ?? ""));
  if (matches) return;
  throw new FundusError("unsupported_media_type", `The request body must be ${expected}.`, {
    status: 415,
    details: { source: { header: "Content-Type" } },
  });
}

/** Parses a form or JSON body; malformed JSON is a `400`. */
function parseBody(text: string, contentType: string): unknown {
  if (contentType === FORM_MEDIA_TYPE) return Object.fromEntries(new URLSearchParams(text));
  try {
    return JSON.parse(text);
  } catch {
    throw new FundusError("invalid_request", "The request body is not valid JSON.", {
      status: 400,
      details: { source: { pointer: "" } },
    });
  }
}
