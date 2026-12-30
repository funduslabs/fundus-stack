import type { Meta } from "@storybook/react-vite";
import {
  ADMIN,
  IN_DEMO,
  MEMBER,
  modulesWithCustomerModules,
  modulesWithProductsPage,
  modulesWithUrlSource,
} from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Modules and services" } satisfies Meta;

export default meta;

const PATH = "/organization/modules-and-services";
const HEADING = "Modules and Services";

/**
 * Both lists. The modules of the installation, marked as such, and the
 * customer modules, with the host's warnings: `legacy` cannot be loaded,
 * `Broken` is defective, `Outdated` has a plugin for a version that is not
 * offered, `Banner A` and `Banner B` want the one banner of `notes`, and
 * `Archive` is switched off. Customer services: `Invoices` active, `Expenses`
 * disabled, `Payroll` with an invalid manifest.
 */
export const ModulesAndServices = at(
  { path: PATH, heading: HEADING },
  { modules: modulesWithCustomerModules },
);

/** The products have a page of their own: neither the list nor the warnings name a module of the installation. */
export const WithProductsPage = at({ path: PATH, heading: HEADING }, { modules: modulesWithProductsPage });

export const ModulesAndServicesInGerman = at(
  { path: PATH, heading: "Module und Dienste" },
  { persona: { ...ADMIN, locale: "de" }, modules: modulesWithCustomerModules },
);

/** Only `platform.manage_modules`: without the customer services. */
export const OnlyModules = at(
  { path: PATH, heading: HEADING },
  {
    persona: { ...ADMIN, permissions: ADMIN.permissions.filter((id) => id !== "platform.manage_services") },
    modules: modulesWithCustomerModules,
  },
);

/** Only `platform.manage_services`: without the modules and their warnings. */
export const OnlyCustomerServices = at(
  { path: PATH, heading: HEADING },
  {
    persona: { ...ADMIN, permissions: ADMIN.permissions.filter((id) => id !== "platform.manage_modules") },
    modules: modulesWithCustomerModules,
  },
);

/** A member with neither permission: the page is not found, and nothing is read. */
export const WithoutPermission = at(
  { path: PATH, heading: "Page Not Found" },
  { persona: MEMBER, modules: modulesWithCustomerModules },
);

/**
 * Registering a customer module: it is saved switched off, checked in the
 * browser and switched on once it passed. The sample modules include
 * `x-invoices` (passes), `x-renamed` (names another slug), `x-faulty`
 * (defective) and `x-banner-c` (wants the banner of Banner A and Banner B);
 * any other slug cannot be loaded.
 */
export const RegisterModule = at(
  { path: `${PATH}?action=register-module`, heading: HEADING, dialog: "Register a Frontend Module" },
  { modules: modulesWithCustomerModules },
);

/** With a module that offers addresses for the URL. */
export const RegisterModuleWithUrlSource = at(
  { path: `${PATH}?action=register-module`, heading: HEADING, dialog: "Register a Frontend Module" },
  { modules: modulesWithUrlSource },
);

export const RegisterCustomerService = at({
  path: `${PATH}?action=register-service`,
  heading: HEADING,
  dialog: "Register a Backend Service",
});

/** With a module that offers addresses for the URL. */
export const RegisterCustomerServiceWithUrlSource = at(
  { path: `${PATH}?action=register-service`, heading: HEADING, dialog: "Register a Backend Service" },
  { modules: modulesWithUrlSource },
);

/** A demo: neither can be registered, also not through the address. */
export const InDemo = at(
  { path: `${PATH}?action=register-module`, heading: HEADING },
  { ...IN_DEMO, modules: modulesWithCustomerModules },
);

/** A demo: no service can be registered through the address either. */
export const RegisterCustomerServiceInDemo = at(
  { path: `${PATH}?action=register-service`, heading: HEADING },
  { ...IN_DEMO, modules: modulesWithCustomerModules },
);

/** The certificate of the organization's own authority, which the servers of its modules and services trust. */
export const CertificateAuthority = at({
  path: `${PATH}?action=certificate-authority`,
  heading: HEADING,
  dialog: "Certificate Authority",
});

export const CertificateAuthorityInGerman = at(
  {
    path: `${PATH}?action=certificate-authority`,
    heading: "Module und Dienste",
    dialog: "Zertifizierungsstelle",
  },
  { persona: { ...ADMIN, locale: "de" } },
);
