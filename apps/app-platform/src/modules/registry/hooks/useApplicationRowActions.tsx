import type { IApplication } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Ban, CircleCheck } from "lucide-react";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import { APPLICATION_ACTION_TEXTS } from "../constants/APPLICATION_ACTION_TEXTS.ts";
import { applicationActionOf } from "../services/applicationActionOf.ts";
import { useApplicationConfirmation } from "./useApplicationConfirmation.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The menu of the rows of the applications: block or unblock one, after a question.
 *
 * @returns The menu and the question.
 */
export function useApplicationRowActions(): IRowActions<IApplication> {
  const t = useRegistryText();
  const { confirmation, ask, close } = useApplicationConfirmation();
  function getRowActions(application: IApplication): readonly IRowAction[] {
    const action = applicationActionOf(application.status);
    const isBlock = action === "block";
    return [
      {
        id: action,
        label: t.fixed(APPLICATION_ACTION_TEXTS[action].button),
        icon: isBlock ? <Ban aria-hidden="true" /> : <CircleCheck aria-hidden="true" />,
        variant: isBlock ? "danger" : "default",
        onSelect: () => void ask(application),
      },
    ];
  }
  return { getRowActions, confirmation, close };
}
