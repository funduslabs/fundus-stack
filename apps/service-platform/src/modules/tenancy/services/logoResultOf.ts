import { createResourceResult, type IOperationResult } from "@fundusstack/server-sdk/http";
import type { ILogo } from "../interfaces/ILogo.ts";
import { toLogoResource } from "./toLogoResource.ts";

/** The answer is data for the console; a browser that opens its address must neither guess another type nor run anything. */
const HEADERS = {
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; sandbox",
} as const;

/**
 * The answer of the operations of the logo.
 *
 * @param tenantId - The tenant.
 * @param logo - Its logo, if it has one.
 * @param fieldsets - The sparse fieldsets the request selects.
 * @returns `200` with the `logos` resource, its `ETag` and headers against sniffing and scripts.
 */
export function logoResultOf(
  tenantId: string,
  logo: ILogo | undefined,
  fieldsets: Readonly<Record<string, readonly string[]>> = {},
): IOperationResult {
  const result = createResourceResult({ status: 200, resource: toLogoResource(tenantId, logo), fieldsets });
  return { ...result, headers: { ...result.headers, ...HEADERS } };
}
