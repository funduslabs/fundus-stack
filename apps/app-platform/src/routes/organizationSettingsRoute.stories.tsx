import type { Meta } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Organization settings" } satisfies Meta;

export default meta;

export const OrganizationSettings = at({ path: "/organization/settings", heading: "Organization settings" });

export const OrganizationSettingsInGerman = at(
  { path: "/organization/settings", heading: "Organisationseinstellungen" },
  { persona: { ...ADMIN, locale: "de" } },
);

/** A member without `platform.manage_organization` sees the settings read-only. */
export const OrganizationSettingsAsMember = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { persona: MEMBER },
);

/** The same, in German. */
export const OrganizationSettingsAsMemberInGerman = at(
  { path: "/organization/settings", heading: "Organisationseinstellungen" },
  { persona: { ...MEMBER, locale: "de" } },
);

/** The admin turns on enforced single sign-on while no user is an emergency account: the page warns. */
export const EnforceSingleSignOnWithoutEmergencyAccount: RouteStoryObj = {
  ...at({ path: "/organization/settings", heading: "Organization settings" }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(await page.findByRole("switch", { name: "Enforce single sign-on" }));
    await page.findByText("No emergency account yet", {}, { timeout: 3000 });
  },
};

/** Single sign-on is enforced, with Ada as the emergency account. */
export const OrganizationSettingsWithSingleSignOnEnforced = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { isSsoEnforced: true, breakGlassUserIds: [ADMIN.userId] },
);

/** A demo: the sample module shows "Talk to us" in place of its feature that is off. */
export const OrganizationSettingsInDemo = at(
  { path: "/organization/settings", heading: "Organization settings" },
  {
    demoMode: {
      status: "active",
      offFeatures: ["platform.import_files", "notes.import_files"],
      contactUrl: "https://example.com/contact",
    },
  },
);

/** A demo in which another product's feature of the same name is off. */
export const OrganizationSettingsInDemoOfOthers = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { demoMode: { status: "active", offFeatures: ["mcp-gateway.import_files"] } },
);

/** The platform does not say whether the tenant is a demo: the console starts and shows every feature. */
export const OrganizationSettingsWithUnknownDemoMode = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { demoMode: { status: "unknown" } },
);
