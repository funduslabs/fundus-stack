import { type AnyRoute, createRoute } from "@tanstack/react-router";
import { ProfilePage } from "../modules/identity/components/ProfilePage.tsx";

/**
 * The route of the user's own profile, `/account/profile`, below the
 * host's layout; the user menu and the command menu open it.
 *
 * @param parentRoute The layout route of the console.
 * @returns The route.
 */
export const profileRoute = (parentRoute: AnyRoute): AnyRoute =>
  createRoute({ getParentRoute: () => parentRoute, path: "account/profile", component: ProfilePage });
