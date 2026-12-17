import { createRoute } from "@tanstack/react-router";
import { HomePage } from "../components/HomePage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The home page of the console, `/`: the overview of the products and their widgets. */
export const homeRoute = createRoute({ getParentRoute: () => shellRoute, path: "/", component: HomePage });
