import { useBlocker } from "@tanstack/react-router";
import { useEffect } from "react";
import type { ILeaveGuard } from "../interfaces/ILeaveGuard.ts";
import type { IPageSaveBarProps } from "../interfaces/IPageSaveBarProps.ts";
import { isOtherPage } from "../services/isOtherPage.ts";

/**
 * Holds back a navigation to another page while there are unsaved changes,
 * until the user decided. It goes on by itself once nothing is unsaved any
 * more. Closing or reloading the tab asks with the browser's own prompt.
 *
 * @param bar Whether there are unsaved changes and what saves them.
 * @returns Whether a navigation waits, and the decisions.
 */
export function useLeaveGuard(bar: Pick<IPageSaveBarProps, "isChanged" | "isSaving" | "save">): ILeaveGuard {
  const { isChanged, isSaving, save } = bar;
  const { proceed, reset } = useBlocker({
    shouldBlockFn: isOtherPage,
    enableBeforeUnload: isChanged,
    disabled: !isChanged,
    withResolver: true,
  });
  useEffect(() => {
    // Not before a save has settled: a refusal may start the form again, and has to be read.
    if (!isChanged && !isSaving) proceed?.();
  }, [isChanged, isSaving, proceed]);
  async function saveThenLeave(): Promise<void> {
    if (await save()) proceed?.();
    else reset?.();
  }
  return {
    isAsking: proceed !== undefined,
    stay: () => reset?.(),
    saveAndLeave: () => void saveThenLeave(),
  };
}
