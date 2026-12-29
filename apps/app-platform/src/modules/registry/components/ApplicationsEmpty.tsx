import { EmptyState } from "@fundusstack/module-sdk/components";
import { AppWindow } from "lucide-react";
import type { JSX } from "react";
import type { IApplicationsEmptyProps } from "../interfaces/IApplicationsEmptyProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * What the table shows without rows: that no application matches the
 * filter, or that none registered yet.
 *
 * @param props Whether a filter is set.
 * @returns The empty state.
 */
export function ApplicationsEmpty({ isFiltered }: IApplicationsEmptyProps): JSX.Element {
  const t = useRegistryText();
  return (
    <EmptyState
      icon={<AppWindow />}
      title={t.fixed(isFiltered ? "applicationsNoMatch" : "applicationsEmpty")}
      description={isFiltered ? undefined : t.fixed("applicationsEmptyDescription")}
    />
  );
}
