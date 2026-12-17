import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdempotencyKey } from "../../../hooks/useIdempotencyKey.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { createRole, updateRole } from "../services/organizationWrites.ts";
import type { IRoleFormDialogProps } from "../interfaces/IRoleFormDialogProps.ts";
import type { IRoleInput } from "../interfaces/IRoleInput.ts";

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
  const { i18n } = useHost();
  const navigate = useNavigate();
  const idempotencyKey = useIdempotencyKey();
  return useOrganizationWrite({
    changes: CHANGES.roles,
    write: async (fetch, input: IRoleInput) => {
      if (props.mode === "edit") {
        await updateRole(fetch, { id: props.role.id, etag, ...input });
        return props.role.id;
      }
      const permissionIds = [...selected].toSorted();
      const key = idempotencyKey({ ...input, permissionIds });
      return createRole(fetch, { ...input, permissionIds, idempotencyKey: key });
    },
    success: (input) =>
      i18n.t(props.mode === "edit" ? "orgAccess.roles.saved" : "orgAccess.roles.created", {
        name: input.name,
      }),
    done: (id) => {
      props.onOpenChange(false);
      if (props.mode === "create") void navigate({ to: `/organization/roles/${encodeURIComponent(id)}` });
    },
  });
}
