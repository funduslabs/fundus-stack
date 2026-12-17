import { Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { applicationActionOf } from "../services/applicationActionOf.ts";
import type { IApplicationActionButtonProps } from "../interfaces/IApplicationActionButtonProps.ts";

/**
 * The button that blocks an active application or unblocks a blocked one,
 * after a question.
 *
 * @param props The application, and what asks.
 * @returns The button.
 */
export function ApplicationActionButton({
  application,
  onClick,
}: IApplicationActionButtonProps): JSX.Element {
  const { i18n } = useHost();
  const name = application.clientName ?? application.id;
  const isBlock = applicationActionOf(application.status) === "block";
  return (
    <Button
      size="sm"
      variant={isBlock ? "secondary" : "ghost"}
      aria-label={i18n.t(isBlock ? "applications.blockLabel" : "applications.unblockLabel", { name })}
      onClick={() => onClick(application)}
    >
      {i18n.t(isBlock ? "applications.block" : "applications.unblock")}
    </Button>
  );
}
