import type { JSX } from "react";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { IdentityProviderList } from "./IdentityProviderList.tsx";

/**
 * The organization's OIDC identity providers: name, issuer, client ID and
 * status, and adding one, also with the command menu (`?action=create`).
 * Needs `platform.manage_identity_providers`; without it the page is not found.
 *
 * @returns The page.
 */
export function IdentityProvidersPage(): JSX.Element {
  const { session } = useHost();
  return session.permissions.includes(PLATFORM_PERMISSIONS.manageIdentityProviders) ? (
    <IdentityProviderList />
  ) : (
    <NotFoundPage />
  );
}
