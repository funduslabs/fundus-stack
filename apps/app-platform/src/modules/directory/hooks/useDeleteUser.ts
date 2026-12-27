import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { USERS_API_PATH } from "../constants/USERS_API_PATH.ts";
import { useRefreshUsers } from "./useRefreshUsers.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Deletes a user (`DELETE /organization/users/{id}` with `If-Match`, GDPR
 * erasure) and goes back to the list.
 *
 * @param userId The user's id.
 * @param name The user's name, for the toast.
 * @returns The mutation, which takes the `ETag` of the user as shown.
 */
export function useDeleteUser(
  userId: string,
  name: string,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, string | undefined> {
  const { i18n, fetch } = useHost();
  const t = useDirectoryText();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const key = useScopedQueryKey();
  const refresh = useRefreshUsers();
  return useMutation({
    mutationFn: (etag: string | undefined) =>
      writeDocument(fetch, { method: "DELETE", path: `${USERS_API_PATH}/${userId}`, etag }),
    onSuccess: async () => {
      toast(t("userDeleted", { name }), { variant: "success" });
      queryClient.removeQueries({ queryKey: key("users", userId) });
      await navigate({ to: "/organization/users" });
      await refresh();
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      await refresh();
    },
  });
}
