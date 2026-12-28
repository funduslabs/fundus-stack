import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import type { IUserVersion } from "../interfaces/IUserVersion.ts";
import { USERS_API_PATH } from "../constants/USERS_API_PATH.ts";
import { useRefreshUsers } from "./useRefreshUsers.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Deletes a user (`DELETE /organization/users/{id}` with `If-Match`, GDPR
 * erasure) and goes back to the list.
 *
 * @param onDeleted Runs once the user is deleted, instead of going back to the list.
 * @returns The mutation, which takes the user as shown.
 */
export function useDeleteUser(
  onDeleted?: () => void,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, IUserVersion> {
  const { i18n, fetch } = useHost();
  const t = useDirectoryText();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const key = useScopedQueryKey();
  const refresh = useRefreshUsers();
  return useMutation({
    mutationFn: ({ id, etag }: IUserVersion) =>
      writeDocument(fetch, { method: "DELETE", path: `${USERS_API_PATH}/${id}`, etag }),
    onSuccess: async (_, { id, name }) => {
      toast(t("userDeleted", { name }), { variant: "success" });
      if (onDeleted === undefined) await navigate({ to: "/organization/users" });
      else onDeleted();
      await refresh();
      // Last, when nothing shows the user any more and would read them again.
      queryClient.removeQueries({ queryKey: key("users", id) });
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      await refresh();
    },
  });
}
