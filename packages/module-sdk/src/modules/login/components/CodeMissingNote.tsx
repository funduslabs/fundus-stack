import { type JSX, useEffect, useState } from "react";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";

/** How long the email usually takes at most, in milliseconds. */
const SHOWN_AFTER_MS = 60_000;

/**
 * What to do when the email with the code does not come. It shows a minute
 * after the step, to everybody: the platform must not say that it sent no
 * code, because that would tell who has an account.
 *
 * @returns A live region, empty at first.
 */
export function CodeMissingNote(): JSX.Element {
  const t = useUiTranslation();
  const [isShown, setIsShown] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => setIsShown(true), SHOWN_AFTER_MS);
    return () => clearTimeout(timeout);
  }, []);
  return (
    <output className="block text-center text-sm text-fg-muted empty:hidden">
      {isShown ? t.fixed("loginScreen.codeMissing") : ""}
    </output>
  );
}
