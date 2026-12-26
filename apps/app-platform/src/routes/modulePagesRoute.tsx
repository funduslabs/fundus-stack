import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { Platform } from "@fundusstack/module-sdk";
import { createModulePagesRoute } from "@fundusstack/module-sdk/host";
import type { AnyRoute } from "@tanstack/react-router";
import type { JSX } from "react";
import { ModuleGate } from "../components/ModuleGate.tsx";
import { NotFoundPage } from "../components/NotFoundPage.tsx";
import { moduleAnyAddressRoute } from "./moduleAnyAddressRoute.tsx";
import { shellRoute } from "./shellRoute.tsx";

/**
 * The `/<slug>` route of a ready module with its pages (`createModulePagesRoute`
 * of the module SDK), rendered through `ModuleGate`, and with a child `$`
 * for addresses none of its pages has, unless it has one.
 *
 * @param slug The module's slug.
 * @param platform The module's platform object.
 * @param pages The loaded values of its plugins of `platform.routes`.
 * @returns The route, or why its pages are refused.
 */
export const modulePagesRoute = (
  slug: string,
  platform: Platform,
  pages: readonly unknown[],
): IResult<AnyRoute, string> => {
  const created = createModulePagesRoute({ parentRoute: shellRoute, platform, pages });
  if (!created.isOk) return err(created.error.message);
  const route = created.value;
  route.update({
    component: function ModulePages(): JSX.Element {
      return <ModuleGate slug={slug} platform={platform} />;
    },
  });
  const children: AnyRoute[] = Array.isArray(route.children) ? route.children : [];
  if (children.some((child) => "path" in child.options && child.options.path === "$")) return ok(route);
  return ok(route.addChildren([...children, moduleAnyAddressRoute(route, NotFoundPage)]));
};
