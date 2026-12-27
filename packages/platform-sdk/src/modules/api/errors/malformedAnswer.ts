import type { IApiError } from "../interfaces/IApiError.ts";

/**
 * The `internal` (`502`) error of a success answer with an undocumented body.
 *
 * @param service - The name of the service.
 * @param operation - The operation that was answered.
 * @returns The error.
 */
export function malformedAnswer(service: string, operation: string): IApiError {
  return {
    code: "internal",
    detail: `The ${service} answered ${operation} with an unexpected body.`,
    status: 502,
    errors: [],
  };
}
