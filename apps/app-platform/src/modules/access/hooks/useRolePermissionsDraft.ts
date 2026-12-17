import { useState } from "react";
import type { IRolePermissionsDraft } from "../interfaces/IRolePermissionsDraft.ts";
import type { IRolePermissionsDraftState } from "../interfaces/IRolePermissionsDraftState.ts";
import type { IRoleProps } from "../interfaces/IRoleProps.ts";
import { heldPermissionIdsOf } from "../services/heldPermissionIdsOf.ts";
import { isSameSet } from "../services/isSameSet.ts";

/**
 * The permissions of a role as the page edits them. The draft keeps the
 * version it started from, so a change made meanwhile is refused (`412`);
 * a newer version replaces it when nothing is unsaved or the draft was just saved.
 *
 * @param props The role as read.
 * @returns The draft.
 */
export function useRolePermissionsDraft({ role }: IRoleProps): IRolePermissionsDraft {
  const { resource, etag } = role;
  const held = heldPermissionIdsOf(resource);
  const [draft, setDraft] = useState<IRolePermissionsDraftState>(() => ({
    etag,
    held,
    selected: new Set(held),
  }));
  const isUnedited = isSameSet(draft.selected, draft.held);
  if (draft.etag !== etag && (isUnedited || isSameSet(draft.selected, held))) {
    setDraft({ etag, held, selected: new Set(held) });
  }
  return {
    etag: draft.etag,
    selected: draft.selected,
    isChanged: !isUnedited,
    select: (selected) => setDraft({ ...draft, selected }),
    reset: () => setDraft({ ...draft, selected: new Set(draft.held) }),
  };
}
