import { type PlatformFetch, useUsageFlow } from "@fundusstack/module-sdk";
import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useIdempotencyKey } from "../../../hooks/useIdempotencyKey.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { createRole } from "../services/createRole.ts";
import { updateRole } from "../services/updateRole.ts";
import type { IRoleFormDialogProps } from "../interfaces/IRoleFormDialogProps.ts";
import type { IRoleInput } from "../interfaces/IRoleInput.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * Creates a custom role with its permissions and opens it, or renames a
 * custom role against the version the draft started from. A retry of the
 * same creation sends the same `Idempotency-Key`.
 *
 * @param props The role to create or to rename, and how to close the dialog.
 * @param etag The `ETag` of the role when the draft started.
 * @param selected The permissions of a new role.
 * @returns The mutation, which takes the name and description; its result is the role's id.
 */
export function useSaveRole(
  props: IRoleFormDialogProps,
  etag: string | undefined,
  selected: ReadonlySet<string>,
): UseMutationResult<string, Error, IRoleInput> {
  const t = useAccessText();
  const navigate = useNavigate();
  const idempotencyKey = useIdempotencyKey();
  const flow = useUsageFlow({ flow: "create_role", isOpen: props.mode === "create" });
  return useOrganizationWrite({
    changes: CHANGES.roles,
    write: flow.track(async (fetch: PlatformFetch, input: IRoleInput) => {
      if (props.mode === "edit") {
        await updateRole(fetch, { id: props.role.id, etag, ...input });
        return props.role.id;
      }
      const permissionIds = [...selected].toSorted();
      const key = idempotencyKey({ ...input, permissionIds });
      const created = await createRole(fetch, { ...input, permissionIds, idempotencyKey: key });
      if (!created.isOk) throw created.error;
      return created.value;
    }),
    success: (input) =>
      t(props.mode === "edit" ? "rolesSaved" : "rolesCreated", {
        name: input.name,
      }),
    done: (id) => {
      props.onOpenChange(false);
      if (props.mode === "create") void navigate({ to: `/organization/roles/${encodeURIComponent(id)}` });
    },
  });
}
