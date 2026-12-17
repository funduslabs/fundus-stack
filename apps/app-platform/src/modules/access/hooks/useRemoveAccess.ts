import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { unassignAccess } from "../services/unassignAccess.ts";
import type { IAccessRow } from "../interfaces/IAccessRow.ts";
import type { IRemoval } from "../interfaces/IRemoval.ts";
import type { IUseAccessColumnsArgs } from "../interfaces/IUseAccessColumnsArgs.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * Takes roles or permissions back from the subject of an access table.
 *
 * @param args The kind, the subject and the rows, for the name in the toast.
 * @returns The removal of a row.
 */
export function useRemoveAccess({ kind, subject, rows }: IUseAccessColumnsArgs): IRemoval<IAccessRow> {
  const t = useAccessText();
  const onError = useWriteErrorToast();
  const write = useOrganizationWrite({
    changes: CHANGES.access,
    write: unassignAccess,
    success: ({ ids }) => t("grantsRemoved", { name: rows.find((row) => row.id === ids[0])?.name ?? ids[0] }),
  });
  return {
    isRemoving: write.isPending,
    remove: (row) => write.mutate({ subject, kind, ids: [row.id] }, { onError }),
  };
}
