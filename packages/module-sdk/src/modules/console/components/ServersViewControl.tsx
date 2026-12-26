import type { JSX } from "react";
import { SegmentedControl, SegmentedControlItem } from "../../components/components/SegmentedControl.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServersViewControlProps } from "../interfaces/IServersViewControlProps.ts";

/**
 * Picks whether the example console lists every server or only those that need attention.
 *
 * @param props See {@link IServersViewControlProps}.
 * @returns The segmented control.
 */
export function ServersViewControl({ view, onViewChange }: IServersViewControlProps): JSX.Element {
  const t = useConsoleText();
  function handleValueChange(value: string): void {
    onViewChange(value);
  }
  return (
    <SegmentedControl
      aria-label={t("console.serversPage.filterServers")}
      size="sm"
      value={view}
      onValueChange={handleValueChange}
    >
      <SegmentedControlItem value="all">{t("console.serversPage.all")}</SegmentedControlItem>
      <SegmentedControlItem value="attention">{t("console.serversPage.needsAttention")}</SegmentedControlItem>
    </SegmentedControl>
  );
}
