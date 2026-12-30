import type { Meta } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { IN_DEMO } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Customer service" } satisfies Meta;

export default meta;

export const CustomerService = at({
  path: "/organization/modules-and-services/services/01900000-0013-7000-8000-000000000001",
  heading: "Invoices",
});

/** The settings, open in their dialog. */
export const EditCustomerService: RouteStoryObj = {
  ...at({
    path: "/organization/modules-and-services/services/01900000-0013-7000-8000-000000000001",
    heading: "Invoices",
  }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(await page.findByRole("button", { name: "Edit" }, { timeout: 5000 }));
    await page.findByRole("dialog", { name: "Edit Backend Service" }, { timeout: 3000 });
  },
};

/** A service whose manifest is invalid: the proxy keeps it off, and the page says why. */
export const InvalidManifest = at({
  path: "/organization/modules-and-services/services/01900000-0013-7000-8000-000000000003",
  heading: "Payroll",
});

/** A demo: the service can be read and removed, not changed. */
export const CustomerServiceInDemo = at(
  {
    path: "/organization/modules-and-services/services/01900000-0013-7000-8000-000000000001",
    heading: "Invoices",
  },
  IN_DEMO,
);
