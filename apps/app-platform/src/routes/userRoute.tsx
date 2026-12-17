import { createRoute } from "@tanstack/react-router";
import { UserPage } from "../modules/directory/components/UserPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** One user of the organization, `/organization/users/$userId`. */
export const userRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/users/$userId",
  component: UserPage,
});
