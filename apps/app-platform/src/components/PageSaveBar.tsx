import { SaveBar } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useLeaveGuard } from "../hooks/useLeaveGuard.ts";
import type { IPageSaveBarProps } from "../interfaces/IPageSaveBarProps.ts";
import { LeaveDialog } from "./LeaveDialog.tsx";

/**
 * The save bar of a console page. While it is there, leaving the page
 * first asks what happens to the changes.
 *
 * @param props The state of the changes, and what saves and discards them.
 * @returns The bar and the question.
 */
export function PageSaveBar(props: IPageSaveBarProps): JSX.Element {
  const { isChanged, isSaving, isSaveDisabled = false, form, save, onDiscard } = props;
  const guard = useLeaveGuard({ isChanged, isSaving, save });
  return (
    <>
      <SaveBar
        isOpen={isChanged}
        isSaving={isSaving}
        isSaveDisabled={isSaveDisabled}
        onDiscard={onDiscard}
        {...(form === undefined ? { onSave: () => void save() } : { form })}
      />
      <LeaveDialog guard={guard} isSaving={isSaving} isSaveDisabled={isSaveDisabled} onDiscard={onDiscard} />
    </>
  );
}
