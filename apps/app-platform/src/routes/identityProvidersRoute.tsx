import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { IDENTITY_PROVIDERS_PATH } from "../constants/IDENTITY_PROVIDERS_PATH.ts";
import { IdentityProvidersPage } from "../modules/identity/components/IdentityProvidersPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's OIDC identity providers, `/organization/identity-providers`. */
export const identityProvidersRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: IDENTITY_PROVIDERS_PATH,
  component: IdentityProvidersPage,
  staticData: NEVER_RECORDED_PAGE,
});
