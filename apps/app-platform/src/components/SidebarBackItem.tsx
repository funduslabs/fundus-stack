import { SidebarItem } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ISidebarBackItemProps } from "../interfaces/ISidebarBackItemProps.ts";

/**
 * "Back to Notes" or "Back to the overview": leaves the organization's area for `path`.
 *
 * @param props See {@link ISidebarBackItemProps}.
 * @returns The link.
 */
export function SidebarBackItem({ path }: ISidebarBackItemProps): JSX.Element {
  const { i18n, modules } = useHost();
  const slug = path.split("/")[1];
  const product = modules.find((state) => state.module.slug === slug)?.module;
  return (
    <SidebarItem asChild icon={<ArrowLeft />}>
      <Link to={path}>
        {product ? i18n.t("shell.backTo", { name: product.name }) : i18n.fixed("shell.backToOverview")}
      </Link>
    </SidebarItem>
  );
}
