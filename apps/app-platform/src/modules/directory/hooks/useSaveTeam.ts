import { type PlatformFetch, useUsageFlow } from "@fundusstack/module-sdk";
import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useIdempotencyKey } from "../../../hooks/useIdempotencyKey.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { createTeam } from "../services/createTeam.ts";
import { updateTeam } from "../services/updateTeam.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import type { ISavedTeam } from "../interfaces/ISavedTeam.ts";
import type { ITeamSubmission } from "../interfaces/ITeamSubmission.ts";
import { fillNewTeam } from "../services/fillNewTeam.ts";
import { teamPathOf } from "../services/teamPathOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useTeamRefusalToasts } from "./useTeamRefusalToasts.ts";

/**
 * Creates a team (top-level or a subteam) and opens it, or changes a team
 * against the version the draft started from, so a change made meanwhile is
 * refused (`412`), never overwritten. A retry of the same creation sends
 * the same `Idempotency-Key`. A new team then gets its members and roles; what
 * the platform refuses of them is said in a toast, and the team stays.
 *
 * @param props The team to create or to edit, and how to close the dialog.
 * @param etag The `ETag` of the team when the draft started.
 * @returns The mutation, which takes the team as typed; its result is the team's id and what it did not get.
 */
export function useSaveTeam(
  props: ITeamFormDialogProps,
  etag: string | undefined,
): UseMutationResult<ISavedTeam, Error, ITeamSubmission> {
  const t = useDirectoryText();
  const navigate = useNavigate();
  const showRefusals = useTeamRefusalToasts();
  const idempotencyKey = useIdempotencyKey();
  const flow = useUsageFlow({ flow: "create_team", isOpen: props.mode === "create" });
  return useOrganizationWrite({
    changes: CHANGES.teams,
    write: flow.track(async (fetch: PlatformFetch, { team, additions }: ITeamSubmission) => {
      if (props.mode === "edit") {
        const isMoved = team.parentId !== props.parent?.id;
        await updateTeam(fetch, { id: props.team.id, etag, ...team, isMoved });
        return { id: props.team.id, refusals: [] };
      }
      const created = await createTeam(fetch, {
        ...team,
        idempotencyKey: idempotencyKey(team),
      });
      if (!created.isOk) throw created.error;
      return { id: created.value, refusals: await fillNewTeam(fetch, created.value, additions) };
    }),
    success: ({ team }) =>
      t(props.mode === "edit" ? "teamsSaved" : "teamsCreated", {
        name: team.name,
      }),
    done: ({ id, refusals }) => {
      props.onOpenChange(false);
      if (props.mode === "create") void navigate({ to: teamPathOf(id) });
      showRefusals(refusals);
    },
  });
}
