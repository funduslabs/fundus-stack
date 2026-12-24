import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";
import {
  IN_DEMO,
  MEMBER,
  modulesWithCustomerModules,
  modulesWithUrlSource,
} from "../../test/fixtures/platformFixtures.ts";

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

/**
 * Registering a customer module beside the modules on the page: it is saved
 * switched off, checked in the browser and switched on once it passed. The
 * sample modules include `x-invoices` (passes), `x-renamed` (names another
 * slug), `x-faulty` (defective) and `x-banner-c` (wants the banner of Banner
 * A and Banner B); any other slug cannot be loaded.
 */
export const RegisterModule = at(
  {
    path: "/organization/modules?action=register",
    heading: "Modules",
    dialog: "Register a customer module",
  },
  { modules: modulesWithCustomerModules },
);

/** A member without `platform.manage_modules`: the page is not found, and nothing is read. */
export const WithoutPermission = at(
  { path: "/organization/modules", heading: "Page not found" },
  { persona: MEMBER, modules: modulesWithCustomerModules },
);

/** With a module that offers addresses for the URL. */
export const RegisterModuleWithUrlSource = at(
  {
    path: "/organization/modules?action=register",
    heading: "Modules",
    dialog: "Register a customer module",
  },
  { modules: modulesWithUrlSource },
);

/** A demo: no module can be registered, also not through the address. */
export const ModulesInDemo = at(
  { path: "/organization/modules?action=register", heading: "Modules" },
  { ...IN_DEMO, modules: modulesWithCustomerModules },
);
