import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Profile" } satisfies Meta;

export default meta;

/** The user's own profile: account, language and theme, one active authenticator app, and sessions. */
export const Profile = at({ path: "/account/profile", heading: "Profile" });

/** A member without an authenticator app, who may add one. */
export const ProfileAsMember = at({ path: "/account/profile", heading: "Profile" }, { persona: MEMBER });

/** A user who saved German and the dark theme on the account: a browser that kept nothing starts with both. */
export const ProfileFromAccount = at(
  { path: "/account/profile", heading: "Profil" },
  { persona: { ...ADMIN, theme: "dark", locale: "de" } },
);
