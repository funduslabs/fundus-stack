import type { IErrorDetail } from "../interfaces/IErrorDetail.ts";
import type { IErrorSource } from "../interfaces/IErrorSource.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ICreateValidationErrorArgs } from "../interfaces/ICreateValidationErrorArgs.ts";
import type { IValidationIssue } from "../interfaces/IValidationIssue.ts";

/**
 * Creates the `400` `invalid_request` error for a request that does not match
 * its schema, with one error object per issue and its
 * `source.pointer`, `source.parameter` or `source.header`.
 *
 * @param input - The validation issues and the part of the request they belong to.
 * @returns The `invalid_request` (`400`) error.
 */
export function createValidationError(input: ICreateValidationErrorArgs): IRequestError {
  const errors: IErrorDetail[] = input.issues.map((issue) => ({
    detail: issue.message,
    source: sourceOf(input.location, keysOf(issue)),
  }));
  return { code: "invalid_request", detail: "The request does not match the API document.", errors };
}

/** The JSON:API `source` of an issue at `path` in the given part of the request. */
function sourceOf(
  location: ICreateValidationErrorArgs["location"],
  path: readonly PropertyKey[],
): IErrorSource {
  if (location === "body") return { pointer: toJsonPointer(path) };
  const name = String(path[0] ?? "");
  return location === "query" ? { parameter: name } : { header: name };
}

/** The path of an issue as plain keys (Standard Schema allows `{ key }` segments). */
function keysOf(issue: IValidationIssue): PropertyKey[] {
  return (issue.path ?? []).map((segment) => (typeof segment === "object" ? segment.key : segment));
}

/** Writes a path as a JSON Pointer (RFC 6901), e.g. `/data/attributes/email`. */
function toJsonPointer(path: readonly PropertyKey[]): string {
  return path.map((key) => `/${String(key).replaceAll("~", "~0").replaceAll("/", "~1")}`).join("");
}
