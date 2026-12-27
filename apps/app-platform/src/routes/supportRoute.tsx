import { createRoute } from "@tanstack/react-router";
import { SupportPage } from "../modules/registry/components/SupportPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** Help with the installation, `/organization/support`. */
export const supportRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/support",
  component: SupportPage,
});
