import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import type { IShowOlderButtonProps } from "../interfaces/IShowOlderButtonProps.ts";

/**
 * "Show older" below the list, which reads the next page of notifications.
 *
 * @param props See {@link IShowOlderButtonProps}.
 * @returns The button.
 */
export function ShowOlderButton({ isLoading, onClick }: IShowOlderButtonProps): JSX.Element {
  const t = useNotificationsText();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="m-2 w-[calc(100%-1rem)]"
      isLoading={isLoading}
      onClick={onClick}
    >
      {t.fixed("showOlder")}
    </Button>
  );
}
