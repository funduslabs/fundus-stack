import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { IDENTITY_PROVIDERS_PATH } from "../constants/IDENTITY_PROVIDERS_PATH.ts";
import { IdentityProviderPage } from "../modules/identity/components/IdentityProviderPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** One identity provider, `/organization/identity-providers/$identityProviderId`. */
export const identityProviderRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: `${IDENTITY_PROVIDERS_PATH}/$identityProviderId`,
  component: IdentityProviderPage,
  staticData: NEVER_RECORDED_PAGE,
});
