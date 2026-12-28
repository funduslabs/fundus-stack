import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import type { IUserStatusChange } from "../interfaces/IUserStatusChange.ts";
import { USERS_API_PATH } from "../constants/USERS_API_PATH.ts";
import { useRefreshUsers } from "./useRefreshUsers.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Deactivates or reactivates a user (`PATCH /organization/users/{id}` with
 * `If-Match`), so a change made meanwhile is not overwritten.
 *
 * @returns The mutation, which takes the user as shown and the new status.
 */
export function useSetUserStatus(): UseMutationResult<
  IReadDocument<unknown> | undefined,
  Error,
  IUserStatusChange
> {
  const { i18n, fetch } = useHost();
  const t = useDirectoryText();
  const refresh = useRefreshUsers();
  return useMutation({
    mutationFn: ({ id, status, etag }: IUserStatusChange) =>
      writeDocument(fetch, {
        method: "PATCH",
        path: `${USERS_API_PATH}/${id}`,
        body: { data: { type: "users", id, attributes: { status } } },
        etag,
      }),
    onSuccess: (_, { name, status }) =>
      toast(t(status === "active" ? "userReactivated" : "userDeactivated", { name }), {
        variant: "success",
      }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: refresh,
  });
}
