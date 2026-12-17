import { createRoute } from "@tanstack/react-router";
import { ProductsPage } from "../modules/registry/components/ProductsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The products of the organization, `/organization/products`. */
export const productsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/products",
  component: ProductsPage,
});
