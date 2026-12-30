import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  ADMIN,
  DEVELOPER,
  localModuleOf,
  MEMBER,
  modulesWithQuestions,
} from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Account" } satisfies Meta;

export default meta;

/** The user's own profile, above the home page: account, language and theme, one active authenticator app, and sessions. */
export const Profile = at({ path: "/?account=profile", heading: "Welcome, Ada", dialog: "Account" });

/** Adding a second authenticator app: after its name, the same dialog asks for a new proof of identity. */
export const AddAuthenticatorApp: RouteStoryObj = {
  ...at({ path: "/?account=profile", heading: "Welcome, Ada", dialog: "Confirm it is you" }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const add = await page.findByRole("button", { name: "Add Authenticator App" }, { timeout: 5000 });
    await waitFor(() => expect(add).toBeEnabled(), { timeout: 5000 });
    await userEvent.click(add);
    const dialog = within(await page.findByRole("dialog", { name: "Add an Authenticator App" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Name" }), "Tablet");
    await userEvent.click(dialog.getByRole("button", { name: "Continue" }));
    await page.findByRole("dialog", { name: "Confirm it is you" }, { timeout: 5000 });
  },
};

/** A member without an authenticator app, who may add one. */
export const ProfileAsMember = at(
  { path: "/?account=profile", heading: "Welcome, Bob", dialog: "Account" },
  { persona: MEMBER },
);

/** A user who saved German and the dark theme on the account: a browser that kept nothing starts with both. */
export const ProfileFromAccount = at(
  { path: "/?account=profile", heading: "Willkommen, Ada", dialog: "Konto" },
  { persona: { ...ADMIN, theme: "dark", locale: "de" } },
);

/** A developer without a local module: the development section is empty, and every module loads from the tenant's origin. */
export const ProfileAsDeveloper = at(
  { path: "/?account=profile", heading: "Welcome, Ada", dialog: "Account" },
  { persona: DEVELOPER },
);

/**
 * A developer with local modules: `notes` from their machine instead of the
 * registered one, the new `x-draft`, the switched-off `x-paused`, and
 * `x-foreign`, whose stored address is not local and which the host
 * therefore never loads. The banner names the two the page loaded.
 */
export const ProfileWithLocalModules = at(
  { path: "/?account=profile", heading: "Welcome, Ada", dialog: "Account" },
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
  { path: "/?account=profile", heading: "Welcome, Bob", dialog: "Account" },
  { persona: MEMBER, modules: modulesWithQuestions },
);

export const ProfileWithModuleSectionsInGerman = at(
  { path: "/?account=profile", heading: "Willkommen, Bob", dialog: "Konto" },
  { persona: { ...MEMBER, locale: "de" }, modules: modulesWithQuestions },
);

/** The applications the user allowed to act for them, above the page the user was on. */
export const MyApplications = at({
  path: "/organization/users?account=applications",
  heading: "Users",
  dialog: "Account",
});
