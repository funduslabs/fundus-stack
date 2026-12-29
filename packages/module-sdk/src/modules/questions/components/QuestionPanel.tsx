import { X } from "lucide-react";
import { type JSX, useId, useRef } from "react";
import { DialogHeader } from "../../components/components/Dialog.tsx";
import { IconButton } from "../../components/components/IconButton.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { useCloseOnEscape } from "../hooks/useCloseOnEscape.ts";
import { useQuestionFocus } from "../hooks/useQuestionFocus.ts";
import type { IQuestionPanelProps } from "../interfaces/IQuestionPanelProps.ts";

/**
 * The dialog of a `SignInQuestion`. It is not modal: no backdrop, no focus
 * trap, and what lies behind it keeps working. It covers at most two thirds of
 * the height, and its body scrolls. Escape closes it while it has the focus.
 *
 * @param props See {@link IQuestionPanelProps}.
 * @returns The dialog.
 */
export function QuestionPanel({ title, children, onClose }: IQuestionPanelProps): JSX.Element {
  const t = useUiTranslation();
  const titleId = useId();
  const panel = useRef<HTMLDialogElement>(null);
  const isAnnounced = useQuestionFocus(panel);
  useCloseOnEscape(panel, onClose);
  return (
    <>
      <output className="sr-only">{isAnnounced && title}</output>
      <dialog
        ref={panel}
        open
        aria-labelledby={titleId}
        tabIndex={-1}
        data-slot="sign-in-question"
        className="fixed inset-x-2 top-auto bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 m-0 flex max-h-[66dvh] w-auto max-w-none animate-pop-in flex-col rounded-xl border border-border bg-surface p-0 text-fg shadow-dialog outline-none sm:right-4 sm:bottom-4 sm:left-auto sm:w-md"
      >
        <DialogHeader>
          <h2 id={titleId} className="font-display text-lg font-medium tracking-display text-fg">
            {title}
          </h2>
        </DialogHeader>
        {children}
        <IconButton
          label={t("dialog.close")}
          icon={<X />}
          size="sm"
          className="absolute top-4 right-4"
          onClick={onClose}
        />
      </dialog>
    </>
  );
}
