import { IDENTITY_PROVIDERS_PATH } from "../../../constants/IDENTITY_PROVIDERS_PATH.ts";

/**
 * The path of one identity provider.
 *
 * @param identityProviderId The id of the provider.
 * @returns The path below the list of identity providers.
 */
export function identityProviderPathOf(identityProviderId: string): string {
  return `${IDENTITY_PROVIDERS_PATH}/${encodeURIComponent(identityProviderId)}`;
}
