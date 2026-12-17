import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useIdempotencyKey } from "../../../hooks/useIdempotencyKey.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { createTeam } from "../services/createTeam.ts";
import { updateTeam } from "../services/updateTeam.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import type { ITeamInput } from "../interfaces/ITeamInput.ts";
import { teamPathOf } from "../services/teamPathOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Creates a team (top-level or a subteam) and opens it, or renames a team
 * against the version the draft started from, so a change made meanwhile is
 * refused (`412`), never overwritten. A retry of the same creation sends
 * the same `Idempotency-Key`.
 *
 * @param props The team to create or to rename, and how to close the dialog.
 * @param etag The `ETag` of the team when the draft started.
 * @returns The mutation, which takes the name and description; its result is the team's id.
 */
export function useSaveTeam(
  props: ITeamFormDialogProps,
  etag: string | undefined,
): UseMutationResult<string, Error, ITeamInput> {
  const t = useDirectoryText();
  const navigate = useNavigate();
  const idempotencyKey = useIdempotencyKey();
  return useOrganizationWrite({
    changes: CHANGES.teams,
    write: async (fetch, input: ITeamInput) => {
      if (props.mode === "edit") {
        await updateTeam(fetch, { id: props.team.id, etag, ...input });
        return props.team.id;
      }
      const parent = props.parent === undefined ? {} : { parentId: props.parent.id };
      const created = await createTeam(fetch, {
        ...input,
        idempotencyKey: idempotencyKey({ ...input, ...parent }),
        ...parent,
      });
      if (!created.isOk) throw created.error;
      return created.value;
    },
    success: (input) =>
      t(props.mode === "edit" ? "teamsSaved" : "teamsCreated", {
        name: input.name,
      }),
    done: (id) => {
      props.onOpenChange(false);
      if (props.mode === "create") void navigate({ to: teamPathOf(id) });
    },
  });
}
