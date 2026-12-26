import { NavigationIcon } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IHomeModulePagesProps } from "../interfaces/IHomeModulePagesProps.ts";

/**
 * The links to the pages of one module on its card of the overview.
 *
 * @param props The module and its pages.
 * @returns The list of links.
 */
export function HomeModulePages({ module, pages }: IHomeModulePagesProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <ul className="-mx-2 flex flex-col" aria-label={i18n.t("home.pages", { product: module.name })}>
      {pages.map((page) => (
        <li key={page.key}>
          <Link
            to={page.path}
            className="flex h-8 items-center gap-2.5 rounded-md px-2 text-fg-muted transition-[background-color,color,scale] duration-100 hover:bg-hover hover:text-fg active:scale-[0.99] active:bg-active focus-ring [&_svg]:size-4"
          >
            <NavigationIcon name={page.icon} />
            {i18n.pick(page.label)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
