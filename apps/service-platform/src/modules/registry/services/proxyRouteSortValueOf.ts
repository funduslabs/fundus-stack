import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";

/**
 * The cursor value of a proxy route for a sort field.
 *
 * @param proxyRoute - The proxy route on the page.
 * @param field - The sort field: `createdAt`, `target`, or any other for the id.
 * @returns The value the cursor holds for the field; a time as ISO 8601.
 */
export function proxyRouteSortValueOf(proxyRoute: IProxyRoute, field: string): string {
  if (field === "createdAt") return proxyRoute.createdAt.toISOString();
  return field === "target" ? proxyRoute.target : proxyRoute.id;
}
