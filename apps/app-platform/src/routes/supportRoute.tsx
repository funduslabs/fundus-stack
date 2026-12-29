import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { SUPPORT_PAGE_PATH } from "@fundusstack/module-sdk/host";
import { createRoute } from "@tanstack/react-router";
import { SupportPage } from "../components/SupportPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The help, `/support`; the user menu, the command menu and every `SupportButton` open the same in a dialog. */
export const supportRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: SUPPORT_PAGE_PATH,
  component: SupportPage,
  staticData: NEVER_RECORDED_PAGE,
});
