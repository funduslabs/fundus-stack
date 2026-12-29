import { useUsageFlow } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { IAccessInput } from "../interfaces/IAccessInput.ts";
import type { IAccessKind } from "../interfaces/IAccessKind.ts";
import { assignMissingAccess } from "../services/assignMissingAccess.ts";
import { useAccessText } from "./useAccessText.ts";
import { ACCESS_KIND_TEXTS } from "../constants/ACCESS_KIND_TEXTS.ts";

/**
 * Gives a subject roles or permissions it does not hold yet and closes the dialog.
 *
 * @param kind Whether roles or permissions are given, for the toast.
 * @param onOpenChange Closes the dialog.
 * @returns The mutation; its result is how many were given.
 */
export function useAssignAccess(
  kind: IAccessKind,
  onOpenChange: (open: boolean) => void,
): UseMutationResult<number, Error, IAccessInput> {
  const t = useAccessText();
  const flow = useUsageFlow({ flow: "assign_access" });
  return useOrganizationWrite({
    changes: CHANGES.access,
    write: flow.track(assignMissingAccess),
    done: (count) => {
      toast(t(ACCESS_KIND_TEXTS[kind].assigned, { count }), { variant: "success" });
      onOpenChange(false);
    },
  });
}
