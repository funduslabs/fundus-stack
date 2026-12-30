import { Badge, Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModuleNameProps } from "../interfaces/IModuleNameProps.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";

/**
 * The name of a module in the administration: a link to the page of a
 * customer module, and marked as such for a module of the installation.
 *
 * @param props The row of the module.
 * @returns The name.
 */
export function ModuleName({ row }: IModuleNameProps): JSX.Element {
  const t = useRegistryText();
  if (row.customerModule !== undefined)
    return (
      <Link asChild>
        <RouterLink to={customerModulePathOf(row.customerModule.id)}>{row.name}</RouterLink>
      </Link>
    );
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="font-medium">{row.name}</span>
      <Badge>{t.fixed("modulesInstallation")}</Badge>
    </span>
  );
}
