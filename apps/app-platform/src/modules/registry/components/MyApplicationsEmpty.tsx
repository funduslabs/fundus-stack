import { EmptyState } from "@fundusstack/module-sdk/components";
import { AppWindow } from "lucide-react";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * That the user allowed no application yet, and how one appears.
 *
 * @returns The empty state.
 */
export function MyApplicationsEmpty(): JSX.Element {
  const t = useRegistryText();
  return (
    <EmptyState
      icon={<AppWindow />}
      title={t.fixed("myApplicationsEmpty")}
      description={t.fixed("myApplicationsEmptyDescription")}
    />
  );
}
