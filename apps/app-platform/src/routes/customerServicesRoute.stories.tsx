import type { Meta } from "@storybook/react-vite";
import { IN_DEMO, modulesWithUrlSource } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Customer services" } satisfies Meta;

export default meta;

/** The organization's customer services: `Invoices` active, `Expenses` disabled, `Payroll` with an invalid manifest. */
export const CustomerServices = at({ path: "/organization/customer-services", heading: "Customer Services" });

export const RegisterCustomerService = at({
  path: "/organization/customer-services?action=register",
  heading: "Customer Services",
  dialog: "Register a Customer Service",
});

/** With a module that offers addresses for the URL. */
export const RegisterCustomerServiceWithUrlSource = at(
  {
    path: "/organization/customer-services?action=register",
    heading: "Customer Services",
    dialog: "Register a Customer Service",
  },
  { modules: modulesWithUrlSource },
);

/** A demo: no service can be registered, also not through the address. */
export const CustomerServicesInDemo = at(
  { path: "/organization/customer-services?action=register", heading: "Customer Services" },
  IN_DEMO,
);
