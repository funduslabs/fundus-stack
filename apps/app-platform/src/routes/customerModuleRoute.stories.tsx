import type { Meta } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";
import { IN_DEMO, modulesWithCustomerModules } from "../../test/fixtures/platformFixtures.ts";

const meta = { ...routeMeta, title: "Routes/Customer module" } satisfies Meta;

export default meta;

export const CustomerModule = at(
  {
    path: "/organization/modules-and-services/modules/01900000-0014-7000-8000-000000000001",
    heading: "Banner A",
  },
  { modules: modulesWithCustomerModules },
);

/** The settings, open in their dialog. */
export const EditCustomerModule: RouteStoryObj = {
  ...at(
    {
      path: "/organization/modules-and-services/modules/01900000-0014-7000-8000-000000000001",
      heading: "Banner A",
    },
    { modules: modulesWithCustomerModules },
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(await page.findByRole("button", { name: "Edit" }, { timeout: 5000 }));
    await page.findByRole("dialog", { name: "Edit Frontend Module" }, { timeout: 3000 });
  },
};

/** A module the host found defective on this page: its page says why. */
export const Defective = at(
  {
    path: "/organization/modules-and-services/modules/01900000-0014-7000-8000-000000000003",
    heading: "Broken",
  },
  { modules: modulesWithCustomerModules },
);

/** A module that is switched off. */
export const SwitchedOff = at({
  path: "/organization/modules-and-services/modules/01900000-0014-7000-8000-000000000005",
  heading: "Archive",
});

/** A demo: the module can be read and removed, not changed. */
export const CustomerModuleInDemo = at(
  {
    path: "/organization/modules-and-services/modules/01900000-0014-7000-8000-000000000001",
    heading: "Banner A",
  },
  { ...IN_DEMO, modules: modulesWithCustomerModules },
);
