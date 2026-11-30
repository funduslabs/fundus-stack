import type { License } from "../interfaces/License.ts";

/**
 * The cursor value of a license for a sort field (`createdAt`, `id`).
 */
export function licenseSortValueOf(license: License, field: string): string {
  return field === "createdAt" ? license.createdAt.toISOString() : license.id;
}
