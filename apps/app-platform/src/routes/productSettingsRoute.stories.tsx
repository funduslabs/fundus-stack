import type { Meta } from "@storybook/react-vite";
import { ADMIN } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Product settings" } satisfies Meta;

export default meta;

/** The settings of every product; the sidebar shows a sub-item for each. */
export const ProductSettings = at({
  path: "/organization/product-settings",
  heading: "Product Settings",
});

/** Opened at the settings of one product, the last on the page. */
export const ProductSettingsAtOneProduct = at({
  path: "/organization/product-settings/connector",
  heading: "Product Settings",
});

export const ProductSettingsInGerman = at(
  { path: "/organization/product-settings", heading: "Produkteinstellungen" },
  { persona: { ...ADMIN, locale: "de" } },
);

/** A demo: the sample module shows "Talk to us" in place of its feature that is off. */
export const ProductSettingsInDemo = at(
  { path: "/organization/product-settings", heading: "Product Settings" },
  {
    demoMode: {
      status: "active",
      offFeatures: ["platform.import_files", "notes.import_files"],
      contactUrl: "https://example.com/contact",
    },
  },
);

/** A demo in which another product's feature of the same name is off. */
export const ProductSettingsInDemoOfOthers = at(
  { path: "/organization/product-settings", heading: "Product Settings" },
  { demoMode: { status: "active", offFeatures: ["mcp-gateway.import_files"] } },
);

/** The platform does not say whether the tenant is a demo: the console starts and shows every feature. */
export const ProductSettingsWithUnknownDemoMode = at(
  { path: "/organization/product-settings", heading: "Product Settings" },
  { demoMode: { status: "unknown" } },
);
