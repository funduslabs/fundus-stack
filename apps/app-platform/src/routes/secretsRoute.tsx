import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { SecretsPage } from "../modules/secrets/components/SecretsPage.tsx";
import { SECRETS_PATH } from "../constants/SECRETS_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** The secrets of the organization: `/organization/secrets?path=…` opens a folder, `/organization/secrets?reference=secret://…` a secret. */
export const secretsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: SECRETS_PATH,
  component: SecretsPage,
  staticData: NEVER_RECORDED_PAGE,
});
