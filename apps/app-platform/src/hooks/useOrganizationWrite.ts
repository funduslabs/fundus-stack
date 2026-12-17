import type { PlatformFetch } from "@fundusstack/module-sdk";
import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/ui";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../providers/HostProvider.tsx";
import { describeWriteError } from "../services/describeWriteError.ts";

/**
 * What a change makes stale, as query keys below `platformQueryKey(scope)`:
 * only those are read again, not every answer of the platform.
 */
export const CHANGES = {
  /** A team created, renamed or deleted (deleting takes its assignments with it). */
  teams: [["teams"], ["organization"], ["roles", "assignees"], ["permissions", "assignees"]],
  /** Members added to or removed from a team. */
  members: [
    ["teams", "members"],
    ["organization", "names"],
  ],
  /** Roles or permissions given or taken. */
  access: [["organization"], ["roles", "assignees"], ["permissions", "assignees"]],
  /** A role created, changed or deleted. */
  roles: [["roles"], ["organization"]],
} as const satisfies Record<string, readonly (readonly string[])[]>;

/** A change of the organisation and the toast that confirms it. */
interface OrganizationWrite<TInput, TResult> {
  readonly write: (fetch: PlatformFetch, input: TInput) => Promise<TResult>;
  /** The queries it makes stale (`CHANGES`). */
  readonly changes: readonly (readonly string[])[];
  /** The confirmation; none when the page shows the result itself. */
  readonly success?: (input: TInput) => string;
  /** Runs before anything is read again, e.g. leaving the page of a deleted resource. */
  readonly done?: (result: TResult, input: TInput) => void;
}

/**
 * A change of the organisation through the API. The change is confirmed in
 * a toast, and afterwards the queries it made stale are read again. A refusal of the API (no escalation, a missing
 * permission, a change made meanwhile) stays in `error`: dialogs show it
 * inline with `describeWriteError`, actions without a dialog pass
 * `onError: useWriteErrorToast()` to `mutate`.
 */
export function useOrganizationWrite<TInput, TResult = unknown>(
  input: OrganizationWrite<TInput, TResult>,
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

/** Shows the refusal of a change in a toast, in the page's language. */
export function useWriteErrorToast(): (error: Error) => void {
  const { i18n } = useHost();
  return (error) => toast(describeWriteError(i18n, error), { variant: "error" });
}
