import { FundusError } from "@fundusstack/core";
import type { RequestBodyDefinition } from "../interfaces/RequestBodyDefinition.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { createValidationError } from "../jsonApi/createValidationError.ts";
import { hasOnlyJsonApiParameters } from "../jsonApi/hasOnlyJsonApiParameters.ts";
import { jsonApiMediaType } from "../jsonApi/jsonApiMediaType.ts";
import { parseMediaType } from "../jsonApi/parseMediaType.ts";
import type { BodyValidationError } from "./interfaces/BodyValidationError.ts";

const FORM_MEDIA_TYPE = "application/x-www-form-urlencoded";

/**
 * Reads and validates the request body of the operation: `415` for another
 * media type (or JSON:API with parameters other than `ext`/`profile`),
 * `400` for a missing required body, malformed JSON or a document that does
 * not match the generated schema (or the error `bodyValidationError`
 * chooses, e.g. the OAuth error codes the RFCs prescribe). Operations
 * without a body ignore it.
 */
export async function readRequestBody(
  context: ServerRequestContext,
  bodyValidationError: BodyValidationError | undefined,
): Promise<unknown> {
  const definition = context.operation?.requestBody;
  if (definition === undefined) return undefined;
  const text = await context.request.text();
  if (text === "") return readEmptyBody(definition);
  checkContentType(context.request.headers.get("content-type"), definition.contentType);
  const body = parseBody(text, definition.contentType);
  const result = definition.schema.safeParse(body);
  if (result.success) return result.data;
  const { issues } = result.error;
  throw (
    bodyValidationError?.({ operationId: context.operation?.operationId, body, issues }) ??
    createValidationError({ issues, location: "body" })
  );
}

/** An empty body is fine for an optional one and a `400` for a required one. */
function readEmptyBody(definition: RequestBodyDefinition): undefined {
  if (definition.requirement === "optional") return undefined;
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
