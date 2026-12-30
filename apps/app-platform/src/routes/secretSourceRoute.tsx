import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { SourcePage } from "../modules/secrets/components/SourcePage.tsx";
import { SECRET_SOURCES_PATH } from "../constants/SECRET_SOURCES_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** One secret source, `/organization/secrets/sources/$sourceId`. */
export const secretSourceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: `${SECRET_SOURCES_PATH}/$sourceId`,
  component: SourcePage,
  staticData: NEVER_RECORDED_PAGE,
});
