import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import { SERVICE_ACCOUNT_CONFIRMATION_TEXTS } from "../constants/SERVICE_ACCOUNT_CONFIRMATION_TEXTS.ts";
import { useDeleteServiceAccount } from "./useDeleteServiceAccount.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useUpdateServiceAccount } from "./useUpdateServiceAccount.ts";

/**
 * The question before a service account in the list is suspended or deleted; to delete it, the user types its name.
 *
 * @param ask Asks a question.
 * @returns What asks it about an account as read.
 */
export function useServiceAccountQuestion(
  ask: IConfirmationState["ask"],
): (kind: "suspend" | "delete", serviceAccount: IServiceAccount) => void {
  const t = useDirectoryText();
  const update = useUpdateServiceAccount();
  const remove = useDeleteServiceAccount();
  return (kind, serviceAccount) => {
    const texts = SERVICE_ACCOUNT_CONFIRMATION_TEXTS[kind];
    ask({
      title: t(texts.title, { name: serviceAccount.name }),
      description: t.fixed(texts.description),
      confirm: t.fixed(texts.confirm),
      isDanger: true,
      ...(kind === "delete" && { word: serviceAccount.name }),
      run: () => {
        if (kind === "delete") remove.mutate(serviceAccount);
        else update.mutate({ serviceAccount, changes: { status: "suspended" } });
      },
    });
  };
}
