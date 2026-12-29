import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import type { IUserQuestions } from "../interfaces/IUserQuestions.ts";
import { useDeleteUser } from "./useDeleteUser.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useSetUserStatus } from "./useSetUserStatus.ts";

/**
 * The questions before a user in the list is deactivated or deleted.
 *
 * @param ask Asks a question.
 * @returns What asks each of them.
 */
export function useUserQuestions(ask: IConfirmationState["ask"]): IUserQuestions {
  const t = useDirectoryText();
  const setStatus = useSetUserStatus();
  const remove = useDeleteUser();
  return {
    askToDeactivate: (user) =>
      ask({
        title: t("userDeactivateTitle", { name: user.name }),
        description: t.fixed("userDeactivateDescription"),
        confirm: t.fixed("userDeactivate"),
        run: () => setStatus.mutate({ ...user, status: "deactivated" }),
      }),
    askToDelete: (user) =>
      ask({
        title: t("userDeleteTitle", { name: user.name }),
        description: t.fixed("userDeleteDescription"),
        confirm: t.fixed("userDelete"),
        isDanger: true,
        run: () => remove.mutate(user),
      }),
  };
}
