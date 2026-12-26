import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServersSelectionBarProps } from "../interfaces/IServersSelectionBarProps.ts";

/**
 * The bar above the example console's table of servers while servers are selected.
 *
 * @param props See {@link IServersSelectionBarProps}.
 * @returns The bar with the number of selected servers and their actions.
 */
export function ServersSelectionBar({ count, onClear }: IServersSelectionBarProps): JSX.Element {
  const t = useConsoleText();
  function handleClear(): void {
    onClear();
  }
  return (
    <div className="flex items-center gap-2 border-b border-border-subtle bg-accent-subtle px-5 py-2 text-sm">
      <span className="font-medium text-accent-fg">
        {count} {t("console.serversPage.selected")}
      </span>
      <Button size="sm" variant="ghost" className="ml-auto" onClick={handleClear}>
        {t("console.serversPage.clear")}
      </Button>
      <Button size="sm" variant="danger">
        {t("console.serversPage.disable")}
      </Button>
    </div>
  );
}
