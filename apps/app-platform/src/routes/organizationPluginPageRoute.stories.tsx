import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER, modulesWithOrganizationPages } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Organization plugin page" } satisfies Meta;

export default meta;

/** A page of the module `x-help` among the organization's pages. */
export const OrganizationPluginPage = at(
  { path: "/organization/diagnostics", heading: "Diagnostics" },
  { modules: modulesWithOrganizationPages },
);

export const OrganizationPluginPageInGerman = at(
  { path: "/organization/diagnostics", heading: "Diagnostics" },
  { modules: modulesWithOrganizationPages, persona: { ...ADMIN, locale: "de" } },
);

/** The module is not enabled for members, so the address is not found. */
export const OrganizationPluginPageAsMember = at(
  { path: "/organization/diagnostics", heading: "Page Not Found" },
  { modules: modulesWithOrganizationPages, persona: MEMBER },
);

/** The host's own page wins over a page of a module at the same path. */
export const HostPageAtTheSamePath = at(
  { path: "/organization/users", heading: "Users" },
  { modules: modulesWithOrganizationPages },
);

/** Without a module that has the page, the address is not found. */
export const WithoutTheModule = at({ path: "/organization/diagnostics", heading: "Page Not Found" });
