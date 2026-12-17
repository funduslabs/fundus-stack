import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { HomeModuleCard } from "./HomeModuleCard.tsx";
import type { IHomeModuleListProps } from "../interfaces/IHomeModuleListProps.ts";

/**
 * The cards of the modules the user can open, on the overview.
 *
 * @param props The modules.
 * @returns The list of cards.
 */
export function HomeModuleList({ modules }: IHomeModuleListProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={i18n.t("shell.products")}>
      {modules.map((module) => (
        <li key={module.slug} data-product={module.slug}>
          <HomeModuleCard module={module} />
        </li>
      ))}
    </ul>
  );
}
