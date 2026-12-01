import { FundusError } from "@fundusstack/core";
import type { ErrorDetail } from "./interfaces/ErrorDetail.ts";
import type { ErrorSource } from "./interfaces/ErrorSource.ts";
import type { ValidationErrorInput } from "./interfaces/ValidationErrorInput.ts";
import type { ValidationIssue } from "./interfaces/ValidationIssue.ts";

/**
 * Creates the `400` `invalid_request` error for a request that does not match
 * its schema, with one error object per issue and its
 * `source.pointer`, `source.parameter` or `source.header`.
 */
export function createValidationError(input: ValidationErrorInput): FundusError {
  const errors: ErrorDetail[] = input.issues.map((issue) => ({
    detail: issue.message,
    source: sourceOf(input.location, keysOf(issue)),
  }));
  return new FundusError("invalid_request", "The request does not match the API document.", {
    status: 400,
    details: { errors },
  });
}

/** The JSON:API `source` of an issue at `path` in the given part of the request. */
function sourceOf(location: ValidationErrorInput["location"], path: readonly PropertyKey[]): ErrorSource {
  if (location === "body") return { pointer: toJsonPointer(path) };
  const name = String(path[0] ?? "");
  return location === "query" ? { parameter: name } : { header: name };
}

/** The path of an issue as plain keys (Standard Schema allows `{ key }` segments). */
function keysOf(issue: ValidationIssue): PropertyKey[] {
  return (issue.path ?? []).map((segment) => (typeof segment === "object" ? segment.key : segment));
}

/** Writes a path as a JSON Pointer (RFC 6901), e.g. `/data/attributes/email`. */
function toJsonPointer(path: readonly PropertyKey[]): string {
  return path.map((key) => `/${String(key).replaceAll("~", "~0").replaceAll("/", "~1")}`).join("");
}
