import type { Meta } from "@storybook/react-vite";
import {
  ADMIN,
  DEVELOPER,
  localModuleOf,
  MEMBER,
  modulesWithQuestions,
} from "../../test/fixtures/platformFixtures.ts";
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

/** A developer without a local module: the development section is empty, and every module loads from the tenant's origin. */
export const ProfileAsDeveloper = at(
  { path: "/account/profile", heading: "Profile" },
  { persona: DEVELOPER },
);

/**
 * A developer with local modules: `notes` from their machine instead of the
 * registered one, the new `x-draft`, the switched-off `x-paused`, and
 * `x-foreign`, whose stored address is not local and which the host
 * therefore never loads. The banner names the two the page loaded.
 */
export const ProfileWithLocalModules = at(
  { path: "/account/profile", heading: "Profile" },
  {
    persona: DEVELOPER,
    localModules: [
      localModuleOf(1, "notes", "http://localhost:5173"),
      localModuleOf(2, "x-draft", "https://127.0.0.1:4173"),
      localModuleOf(3, "x-paused", "http://localhost:5174", false),
      localModuleOf(4, "x-foreign", "http://localhost.example.com:5173"),
    ],
  },
);

/** Sections of modules with what the person decides for themselves; the one of `x-unwell` failed in its own place. */
export const ProfileWithModuleSections = at(
  { path: "/account/profile", heading: "Profile" },
  { persona: MEMBER, modules: modulesWithQuestions },
);

export const ProfileWithModuleSectionsInGerman = at(
  { path: "/account/profile", heading: "Profil" },
  { persona: { ...MEMBER, locale: "de" }, modules: modulesWithQuestions },
);
