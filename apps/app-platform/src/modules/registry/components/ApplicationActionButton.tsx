import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { APPLICATION_ACTION_TEXTS } from "../constants/APPLICATION_ACTION_TEXTS.ts";
import { applicationActionOf } from "../services/applicationActionOf.ts";
import type { IApplicationActionButtonProps } from "../interfaces/IApplicationActionButtonProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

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
  const t = useRegistryText();
  const name = application.clientName ?? application.id;
  const action = applicationActionOf(application.status);
  const texts = APPLICATION_ACTION_TEXTS[action];
  return (
    <Button
      size="sm"
      variant={action === "block" ? "secondary" : "ghost"}
      aria-label={t(texts.label, { name })}
      onClick={() => onClick(application)}
    >
      {t(texts.button)}
    </Button>
  );
}
