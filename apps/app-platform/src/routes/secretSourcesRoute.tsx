import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { SourcesPage } from "../modules/secrets/components/SourcesPage.tsx";
import { SECRET_SOURCES_PATH } from "../constants/SECRET_SOURCES_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** The secret sources of the organization, `/organization/secrets/sources`. */
export const secretSourcesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: SECRET_SOURCES_PATH,
  component: SourcesPage,
  staticData: NEVER_RECORDED_PAGE,
});
