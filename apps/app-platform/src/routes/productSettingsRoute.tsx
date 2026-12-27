import { createRoute } from "@tanstack/react-router";
import { ProductSettingsPage } from "../modules/tenancy/components/ProductSettingsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/**
 * The settings of every product for the whole organization on one page,
 * `/organization/product-settings`; with a slug, scrolled to that product.
 */
export const productSettingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/product-settings/{-$slug}",
  component: ProductSettingsPage,
});
