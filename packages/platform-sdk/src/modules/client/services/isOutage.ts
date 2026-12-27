import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { REFUSING_CODES } from "../constants/REFUSING_CODES.ts";

/**
 * Whether an error says nothing about the secret, only that the platform or
 * the source of the secret cannot answer now: it cannot be reached, answers
 * late, fails (`5xx`) or limits the rate (`429`). Only then may an earlier
 * value be used. Every other error is an answer (not bound, gone, forbidden,
 * the service's credential refused) and ends the use of the value.
 *
 * @param error - The error of the request or of one entry.
 * @returns Whether an earlier value may be used.
 */
export function isOutage(error: IApiError): boolean {
  if (error.status === 408 || error.status === 429) return true;
  return error.status >= 500 && !REFUSING_CODES.includes(error.code);
}
