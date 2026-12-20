import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";
import { MEMBER, modulesWithCustomerModules } from "../../test/fixtures/platformFixtures.ts";

const meta = { ...routeMeta, title: "Routes/Modules" } satisfies Meta;

export default meta;

/**
 * The organization's modules with the host's warnings: `legacy` cannot be
 * loaded, `Broken` is defective, `Outdated` has a plugin for a version that
 * is not offered, `Banner A` and `Banner B` want the one banner of `notes`,
 * and `Archive` is switched off.
 */
export const Modules = at(
  { path: "/organization/modules", heading: "Modules" },
  { modules: modulesWithCustomerModules },
);

export const RegisterModule = at({
  path: "/organization/modules?action=register",
  heading: "Modules",
  dialog: "Register a customer module",
});

/** A member without `platform.manage_modules`: the page is not found, and nothing is read. */
export const WithoutPermission = at(
  { path: "/organization/modules", heading: "Page not found" },
  { persona: MEMBER, modules: modulesWithCustomerModules },
);
