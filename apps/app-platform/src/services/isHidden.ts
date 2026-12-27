import { FundusError } from "@fundusstack/platform-sdk/core";
import { HIDDEN_CODES } from "../constants/HIDDEN_CODES.ts";

/**
 * Whether the platform answered that there is nothing to show this principal (`404`, or `403`).
 *
 * @param error The error of a read.
 * @returns Whether the resource is unknown or hidden.
 */
export function isHidden(error: unknown): boolean {
  return error instanceof FundusError && HIDDEN_CODES.some((code) => code === error.code);
}
