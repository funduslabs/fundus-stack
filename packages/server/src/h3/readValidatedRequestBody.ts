import { err, type IResult, ok } from "@fundusstack/core";
import type { H3Event } from "h3";
import type { z } from "zod";
import { createValidationError } from "../jsonApi/createValidationError.ts";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";
import { hasOnlyJsonApiParameters } from "../jsonApi/hasOnlyJsonApiParameters.ts";
import { jsonApiMediaType } from "../jsonApi/jsonApiMediaType.ts";
import { parseMediaType } from "../jsonApi/parseMediaType.ts";
import { findRequestState } from "./findRequestState.ts";
import type { RequestBodyValidationInput } from "./interfaces/RequestBodyValidationInput.ts";

/** The media type of HTML and OAuth forms. */
const FORM_MEDIA_TYPE = "application/x-www-form-urlencoded";

/**
 * Reads the request body of a file route. Forms are read as one string per
 * field; an empty body is `undefined` when the schema accepts it. h3's
 * `readValidatedBody` is not used because it has no media type check and
 * answers malformed JSON in its own format.
 *
 * @param event - The event of the request.
 * @param input - The schema, the documented media type and an optional
 *   choice of the validation error.
 * @returns The parsed body, or `unsupported_media_type` (`415`) for another
 *   media type (or JSON:API with parameters other than `ext`/`profile`),
 *   `invalid_request` (`400`) for a missing required body, malformed JSON or
 *   a document that does not match the schema (one error per issue with
 *   `source.pointer`, or the error `validationError` chooses, e.g. the OAuth
 *   error codes the RFCs prescribe).
 */
export async function readValidatedRequestBody<TOutput>(
  event: H3Event,
  input: RequestBodyValidationInput<z.ZodType<TOutput>>,
): Promise<IResult<TOutput, RequestError>> {
  const text = await event.req.text();
  if (text === "") return readEmptyBody(input.schema);
  const contentType = checkContentType(event.req.headers.get("content-type"), input.contentType);
  if (!contentType.isOk) return contentType;
  const body = parseBody(text, input.contentType);
  if (!body.isOk) return body;
  const result = await input.schema.safeParseAsync(body.value);
  if (result.success) return ok(result.data);
  const { issues } = result.error;
  return err(
    input.validationError?.({
      operationId: findRequestState(event)?.operationId,
      body: body.value,
      issues,
    }) ?? createValidationError({ issues, location: "body" }),
  );
}

/** An empty body is fine for a schema that accepts `undefined` and a `400` otherwise. */
function readEmptyBody<TOutput>(schema: z.ZodType<TOutput>): IResult<TOutput, RequestError> {
  const result = schema.safeParse(undefined);
  if (result.success) return ok(result.data);
  return err({
    code: "invalid_request",
    detail: "This operation requires a request body.",
    source: { pointer: "" },
  });
}

/** Fails with `415` unless the `Content-Type` is the documented media type. */
function checkContentType(contentType: string | null, expected: string): IResult<void, RequestError> {
  const sent = parseMediaType(contentType ?? "").essence;
  const matches =
    sent === expected && (expected !== jsonApiMediaType || hasOnlyJsonApiParameters(contentType ?? ""));
  if (matches) return ok(undefined);
  return err({
    code: "unsupported_media_type",
    detail: `The request body must be ${expected}.`,
    source: { header: "Content-Type" },
  });
}

/** Parses a form or JSON body; malformed JSON is a `400`. */
function parseBody(text: string, contentType: string): IResult<unknown, RequestError> {
  if (contentType === FORM_MEDIA_TYPE) return ok(Object.fromEntries(new URLSearchParams(text)));
  try {
    return ok(JSON.parse(text));
  } catch (error) {
    return err({
      code: "invalid_request",
      detail: "The request body is not valid JSON.",
      source: { pointer: "" },
      cause: error,
    });
  }
}
