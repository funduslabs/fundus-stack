import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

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
