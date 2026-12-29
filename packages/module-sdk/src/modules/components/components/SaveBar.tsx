import { type JSX, useContext } from "react";
import { createPortal } from "react-dom";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ISaveBarProps } from "../interfaces/ISaveBarProps.ts";
import { AppShellContext } from "../providers/AppShellContext.ts";
import { Button } from "./Button.tsx";

/**
 * The bar that saves or discards the changes of a page. It slides in at the
 * bottom of the content while there are unsaved changes, and out once they are
 * saved or discarded. In an `AppShell` it takes its own room below the
 * scrolling area, so it covers nothing; elsewhere it sticks to the bottom.
 *
 * @param props See {@link ISaveBarProps}.
 * @returns The bar; hidden from everyone while there is nothing to save.
 */
export function SaveBar(props: ISaveBarProps): JSX.Element | null {
  const { isOpen, isSaving = false, isSaveDisabled = false, form, onSave, onDiscard, children } = props;
  const t = useUiTranslation();
  const shell = useContext(AppShellContext);
  const neverRecordMark = useNeverRecordMark();
  const bar = (
    <div
      {...neverRecordMark}
      data-slot="save-bar"
      data-state={isOpen ? "open" : "closed"}
      inert={!isOpen}
      className="invisible sticky bottom-0 z-10 grid grid-rows-[0fr] transition-[grid-template-rows,visibility] duration-200 ease-snappy data-[state=open]:visible data-[state=open]:grid-rows-[1fr]"
    >
      <div className="min-h-0 overflow-hidden">
        <div className="rule-t flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-surface px-5 py-3 md:px-10">
          <output className="text-base text-fg-muted">
            {isOpen && (children ?? t.fixed("saveBar.message"))}
          </output>
          <div className="ml-auto flex items-center gap-2">
            <Button disabled={isSaving} onClick={onDiscard}>
              {t.fixed("saveBar.discard")}
            </Button>
            <Button
              type={form === undefined ? "button" : "submit"}
              form={form}
              variant="primary"
              // Closed, it stays off: Enter in a field would submit the form without a change.
              disabled={!isOpen || isSaveDisabled}
              isLoading={isSaving}
              onClick={onSave}
            >
              {t.fixed("saveBar.save")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
  return shell === null ? bar : shell.footer && createPortal(bar, shell.footer);
}
