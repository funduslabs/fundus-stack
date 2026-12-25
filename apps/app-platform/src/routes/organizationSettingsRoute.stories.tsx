import type { Meta } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { LOGOS } from "../../test/fixtures/logoFixtures.ts";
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

/** A wide logo: whole in the navigation and in the settings. */
export const OrganizationSettingsWithWideLogo = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { logo: LOGOS.wide },
);

/** A square logo, and everything in German. */
export const OrganizationSettingsWithSquareLogoInGerman = at(
  { path: "/organization/settings", heading: "Organisationseinstellungen" },
  { logo: LOGOS.square, persona: { ...ADMIN, locale: "de" } },
);

/** A white logo: on a dark background in both themes. */
export const OrganizationSettingsWithLightLogo = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { logo: LOGOS.light },
);

/** A member sees the logo, without the buttons to change it. */
export const OrganizationSettingsWithLogoAsMember = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { logo: LOGOS.wide, persona: MEMBER },
);

/** The platform does not answer for the logo: the initials stand in for it. */
export const OrganizationSettingsWithUnavailableLogo = at(
  { path: "/organization/settings", heading: "Organization settings" },
  { logo: "unavailable" },
);

/** A chosen file, shown before it is saved. */
export const ChosenLogo: RouteStoryObj = {
  ...at({ path: "/organization/settings", heading: "Organization settings", dialog: "Use this logo?" }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const bytes = Uint8Array.from(atob(LOGOS.wide.image), (character) => character.charCodeAt(0));
    const file = new File([bytes], "kestrel.png", { type: "image/png" });
    await userEvent.upload(await page.findByLabelText("Logo file"), file);
    await page.findByRole("dialog", { name: "Use this logo?" });
  },
};

/** A chosen SVG: the PNG the browser made of it, and that only this is uploaded. */
export const ChosenSvgLogo: RouteStoryObj = {
  ...at({ path: "/organization/settings", heading: "Organization settings", dialog: "Use this logo?" }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path d="M8 56 32 8l24 48-24-16z" fill="#1f4b99"/></svg>`;
    const file = new File([svg], "kestrel.svg", { type: "image/svg+xml" });
    await userEvent.upload(await page.findByLabelText("Logo file"), file);
    await page.findByRole("dialog", { name: "Use this logo?" });
  },
};
