import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import type { IUseOrganizationWriteArgs } from "../interfaces/IUseOrganizationWriteArgs.ts";
import { useHost } from "./useHost.ts";

/**
 * A change of the organisation through the API. The change is confirmed in
 * a toast, and afterwards the queries it made stale are read again. A
 * refusal of the API (no escalation, a missing permission, a change made
 * meanwhile) stays in `error`: dialogs show it inline with
 * `describeWriteError`, actions without a dialog pass
 * `onError: useWriteErrorToast()` to `mutate`.
 *
 * @param input The change, what it makes stale and how it is confirmed.
 * @returns The mutation.
 */
export function useOrganizationWrite<TInput, TResult = unknown>(
  input: IUseOrganizationWriteArgs<TInput, TResult>,
): UseMutationResult<TResult, Error, TInput> {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: TInput) => input.write(fetch, variables),
    onSuccess: (result, variables) => {
      if (input.success !== undefined) toast(input.success(variables), { variant: "success" });
      input.done?.(result, variables);
    },
    // After a refusal too: a change of several requests may have been made in part.
    onSettled: () =>
      Promise.all(
        input.changes.map((key) =>
          queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, ...key) }),
        ),
      ),
  });
}
