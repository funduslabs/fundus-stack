import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Customer service" } satisfies Meta;

export default meta;

export const CustomerService = at({
  path: "/organization/customer-services/01900000-0013-7000-8000-000000000001",
  heading: "Invoices",
});

/** A service whose manifest is invalid: the gateway keeps it off, and the page says why. */
export const InvalidManifest = at({
  path: "/organization/customer-services/01900000-0013-7000-8000-000000000003",
  heading: "Payroll",
});
