import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IMyApplicationCellProps } from "../interfaces/IMyApplicationCellProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The name of an application the user authorised, and whether the
 * organization blocked it.
 *
 * @param props What the user allowed the application.
 * @returns The cell's content.
 */
export function MyApplicationName({ attributes }: IMyApplicationCellProps): JSX.Element {
  const t = useRegistryText();
  return (
    <span className="flex flex-wrap items-center gap-2 font-medium">
      {attributes.name}
      {attributes.applicationStatus === "blocked" && (
        <Badge tone="warning">{t.fixed("myApplicationsBlocked")}</Badge>
      )}
    </span>
  );
}
