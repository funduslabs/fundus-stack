import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { IdentityProviderDetail } from "./IdentityProviderDetail.tsx";

/**
 * One identity provider: its settings and the redirect URI to register,
 * when its secret was last replaced (never the secret), changing,
 * enabling, disabling and deleting it. Needs
 * `platform.manage_identity_providers`; without it the page is not found.
 *
 * @returns The page.
 */
export function IdentityProviderPage(): JSX.Element {
  const { session } = useHost();
  const { identityProviderId } = useParams({ strict: false });
  if (
    !session.permissions.includes(PLATFORM_PERMISSIONS.manageIdentityProviders) ||
    identityProviderId === undefined
  )
    return <NotFoundPage />;
  return <IdentityProviderDetail identityProviderId={identityProviderId} />;
}
