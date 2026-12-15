import type { ICreateModuleRoutes } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { createElement } from "react";

/** The pages of the sample module: `/approvals`. */
export const moduleRoutes: ICreateModuleRoutes = (parentRoute) => [
  createRoute({
    getParentRoute: () => parentRoute,
    path: "approvals",
    component: () => createElement("h1", null, "Approvals"),
  }),
];
