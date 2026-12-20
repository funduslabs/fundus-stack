import { createRoute } from "@tanstack/react-router";
import { ProfilePage } from "../modules/identity/components/ProfilePage.tsx";
import { LocalModulesSection } from "../modules/registry/components/LocalModulesSection.tsx";
import { shellRoute } from "./shellRoute.tsx";

/**
 * The user's own profile, `/account/profile`; the user menu and the command
 * menu open it. A developer runs local modules from its development section.
 */
export const profileRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "account/profile",
  component: () => <ProfilePage development={<LocalModulesSection />} />,
});
