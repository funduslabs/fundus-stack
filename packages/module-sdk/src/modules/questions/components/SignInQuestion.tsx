import { type JSX, useCallback, useState } from "react";
import { useQuestionTurn } from "../hooks/useQuestionTurn.ts";
import type { IQuestionPanelProps } from "../interfaces/IQuestionPanelProps.ts";
import type { ISignInQuestionProps } from "../interfaces/ISignInQuestionProps.ts";
import { QuestionPanel } from "./QuestionPanel.tsx";

/**
 * A question to the person who signed in, for a plugin of
 * `platformSignInQuestions`: a dialog in the corner of the window, at the
 * bottom edge of a phone, which leaves the page usable. Render it while there
 * is something to ask and stop once it is answered. Other questions wait until
 * then. Whoever closes it has not answered, and sees it again at the next page
 * load if the plugin still asks.
 *
 * ```tsx
 * <SignInQuestion title={fixed("newsletter.question")}>
 *   <DialogBody>{fixed("newsletter.text")}</DialogBody>
 *   <DialogFooter>
 *     <Button onClick={refuse}>{fixed("newsletter.no")}</Button>
 *     <Button onClick={agree}>{fixed("newsletter.yes")}</Button>
 *   </DialogFooter>
 * </SignInQuestion>
 * ```
 *
 * @param props See {@link ISignInQuestionProps}.
 * @returns The question once it is its turn, or `null`.
 */
export function SignInQuestion(props: ISignInQuestionProps): JSX.Element | null {
  const [isClosed, setIsClosed] = useState(false);
  const handleClose = useCallback(() => setIsClosed(true), []);
  return isClosed ? null : <WaitingQuestion {...props} onClose={handleClose} />;
}

/** A question that nobody closed: it waits for its turn, and leaves the queue when it goes. */
function WaitingQuestion(props: IQuestionPanelProps): JSX.Element | null {
  return useQuestionTurn() ? <QuestionPanel {...props} /> : null;
}
