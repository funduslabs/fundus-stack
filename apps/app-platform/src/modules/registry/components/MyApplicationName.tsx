import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IMyApplicationCellProps } from "../interfaces/IMyApplicationCellProps.ts";

/**
 * The name of an application the user authorised, and whether the
 * organization blocked it.
 *
 * @param props What the user allowed the application.
 * @returns The cell's content.
 */
export function MyApplicationName({ attributes }: IMyApplicationCellProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <span className="flex flex-wrap items-center gap-2 font-medium">
      {attributes.name}
      {attributes.applicationStatus === "blocked" && (
        <Badge tone="warning">{i18n.t("myApplications.blocked")}</Badge>
      )}
    </span>
  );
}
