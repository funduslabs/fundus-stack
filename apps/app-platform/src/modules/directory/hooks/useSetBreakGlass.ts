import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import type { IBreakGlassChange } from "../interfaces/IBreakGlassChange.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";
import { useRefreshUsers } from "./useRefreshUsers.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Marks a user as a break-glass account or no longer (`PATCH
 * /organization/users/{id}` with `isBreakGlass` and `If-Match`). The
 * platform refuses to unmark the last active one while single sign-on is
 * enforced (`409` `break_glass_user_required`), which a toast says.
 *
 * @param userId The user's id.
 * @param name The user's name, for the toast.
 * @returns The mutation.
 */
export function useSetBreakGlass(
  userId: string,
  name: string,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, IBreakGlassChange> {
  const { i18n, fetch } = useHost();
  const t = useDirectoryText();
  const refresh = useRefreshUsers();
  return useMutation({
    mutationFn: ({ isBreakGlass, etag }: IBreakGlassChange) =>
      writeDocument(fetch, {
        method: "PATCH",
        path: userApiPathOf(userId),
        body: { data: { type: "users", id: userId, attributes: { isBreakGlass } } },
        etag,
      }),
    onSuccess: (_, { isBreakGlass }) =>
      toast(t(isBreakGlass ? "userBreakGlassOn" : "userBreakGlassOff", { name }), { variant: "success" }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: refresh,
  });
}
