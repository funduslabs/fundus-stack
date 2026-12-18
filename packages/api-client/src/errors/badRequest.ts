import type { ApiError } from "../interfaces/ApiError.ts";

/**
 * The `bad_request` (`400`) error of an input the SDK refuses before it asks the service.
 *
 * @param detail - What is wrong with the input.
 * @returns The error.
 */
export function badRequest(detail: string): ApiError {
  return { code: "bad_request", detail, status: 400, errors: [] };
}
