import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { within } from "storybook/test";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import { ADMIN, MEMBER, products } from "../../test/fixtures/platformFixtures.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Products" } satisfies Meta;

export default meta;

/** Every product of the installation: `reports` is the one the organization has not enabled, `legacy` has an invalid manifest. */
export const Products: RouteStoryObj = {
  ...at({ path: "/organization/products", heading: "Fundus Products" }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const card = async (name: string) => {
      const element = (await page.findByText(name, { selector: "h3" })).closest<HTMLElement>(
        "[data-product]",
      );
      if (element === null) throw new Error(`No card holds the product ${name}.`);
      return within(element);
    };
    await (await card("Notes")).findByText("Enabled");
    await (await card("Reports")).findByText("Not enabled");
    // The owner can read why the platform keeps a product off.
    await (await card("Legacy")).findByRole("button", { name: "Show Reason" });
  },
};

/** The product the console cannot load is not enabled either: nothing warns about it. */
export const ProductsWithIncompatibleOff: RouteStoryObj = {
  parameters: {
    route: { path: "/organization/products", heading: "Fundus Products" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          // The overview only; the console's read of the usable products goes on to the platform's.
          http.get("*/api/platform/v1/organization/products", ({ request }) => {
            if (new URL(request.url).searchParams.has("filter[isUsable]")) return undefined;
            const data = products.map((product) =>
              product.id === "legacy"
                ? { ...product, attributes: { ...product.attributes, isEnabled: false } }
                : product,
            );
            return HttpResponse.json(
              { data, links: { next: null } },
              { headers: { "content-type": "application/vnd.api+json" } },
            );
          }),
          ...platformHandlers(),
        ],
      },
    },
  },
};

export const ProductsAsMember = at(
  { path: "/organization/products", heading: "Fundus Products" },
  { persona: MEMBER },
);

export const ProductsInGerman = at(
  { path: "/organization/products", heading: "Fundus-Produkte" },
  { persona: { ...ADMIN, locale: "de" } },
);
