import { FundusError } from "@fundusstack/core";

/**
 * Throws `400` `invalid_request` with `source.parameter` when a query
 * parameter is missing though required, or does not match its pattern of
 * the platform's API document.
 */
export function assertQueryPattern(
  query: URLSearchParams,
  input: { readonly name: string; readonly pattern: RegExp; readonly required: boolean },
): void {
  const value = query.get(input.name);
  if (value === null ? !input.required : input.pattern.test(value)) return;
  throw new FundusError(
    "invalid_request",
    value === null ? `${input.name} is required.` : `${input.name} must match ${String(input.pattern)}.`,
    { status: 400, details: { source: { parameter: input.name } } },
  );
}
