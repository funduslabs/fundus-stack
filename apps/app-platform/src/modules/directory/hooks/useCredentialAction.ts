import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import type { ICredentialAction } from "../interfaces/ICredentialAction.ts";

/**
 * Resets an authenticator app of a user or ends sessions; the user's
 * credentials are read again afterwards.
 *
 * @param userId The user's id.
 * @returns The mutation, which takes the change.
 */
export function useCredentialAction(
  userId: string,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, ICredentialAction> {
  const { i18n, fetch } = useHost();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return useMutation({
    mutationFn: (input: ICredentialAction) =>
      writeDocument(fetch, { method: input.method, path: input.path, isIdempotent: input.method === "POST" }),
    onSuccess: (_, input) => toast(input.done, { variant: "success" }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key("users", userId) }),
  });
}
