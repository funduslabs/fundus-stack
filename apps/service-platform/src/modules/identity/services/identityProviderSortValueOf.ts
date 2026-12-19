import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";

/**
 * The cursor value of an identity provider for a sort field.
 *
 * @param provider - The provider at the edge of the page.
 * @param field - The sort field; `createdAt`, else the id is used.
 * @returns The creation time as ISO 8601 for `createdAt`, else the id.
 */
export function identityProviderSortValueOf(provider: IIdentityProvider, field: string): string {
  return field === "createdAt" ? provider.createdAt.toISOString() : provider.id;
}
