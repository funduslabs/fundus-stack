/**
 * @file The readers and checks of `@fundusstack/server` with the signatures
 * they had before they returned an `IResult`: each returns the value or
 * throws the error with `toHttpError`. A bridge until service-platform
 * handles the results itself (FUN-268).
 */
import type { IResult } from "@fundusstack/core";
import {
  checkDocumentId,
  checkIfMatch,
  type DocumentIdInput,
  type IfMatchInput,
  type ListPage,
  type ListPageInput,
  type ListParameterInput,
  parseInclude as parseIncludeResult,
  type QueryValidationInput,
  readListPage as readListPageResult,
  readValidatedHeaders as readValidatedHeadersResult,
  readValidatedPath as readValidatedPathResult,
  readValidatedQuery as readValidatedQueryResult,
  readValidatedRequestBody as readValidatedRequestBodyResult,
  type RequestBodyValidationInput,
  type RequestError,
  toHttpError,
} from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { z } from "zod";

/** The value of a result, or its error thrown with `toHttpError`. */
function orThrow<TValue>(result: IResult<TValue, RequestError>): TValue {
  if (result.isOk) return result.value;
  throw toHttpError(result.error);
}

/** `readValidatedQuery` of `@fundusstack/server`, throwing its error. */
export async function readValidatedQuery<TOutput>(
  event: H3Event,
  input: QueryValidationInput<z.ZodType<TOutput>>,
): Promise<TOutput> {
  return orThrow(await readValidatedQueryResult(event, input));
}

/** `readValidatedPath` of `@fundusstack/server`, throwing its error. */
export async function readValidatedPath<TOutput>(
  event: H3Event,
  schema: z.ZodType<TOutput>,
): Promise<TOutput> {
  return orThrow(await readValidatedPathResult(event, schema));
}

/** `readValidatedHeaders` of `@fundusstack/server`, throwing its error. */
export function readValidatedHeaders<TOutput>(event: H3Event, schema: z.ZodType<TOutput>): TOutput {
  return orThrow(readValidatedHeadersResult(event, schema));
}

/** `readValidatedRequestBody` of `@fundusstack/server`, throwing its error. */
export async function readValidatedRequestBody<TOutput>(
  event: H3Event,
  input: RequestBodyValidationInput<z.ZodType<TOutput>>,
): Promise<TOutput> {
  return orThrow(await readValidatedRequestBodyResult(event, input));
}

/** `checkDocumentId` of `@fundusstack/server`, throwing its error. */
export function assertDocumentId(input: DocumentIdInput): void {
  orThrow(checkDocumentId(input));
}

/** `checkIfMatch` of `@fundusstack/server`, throwing its error. */
export function assertIfMatch(input: IfMatchInput): void {
  orThrow(checkIfMatch(input));
}

/** `readListPage` of `@fundusstack/server`, throwing its error. */
export async function readListPage<TRow>(input: ListPageInput<TRow>): Promise<ListPage<TRow>> {
  return orThrow(await readListPageResult(input));
}

/** `parseInclude` of `@fundusstack/server`, throwing its error. */
export function parseInclude(input: ListParameterInput): string[] {
  return orThrow(parseIncludeResult(input));
}
