import { Link } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IPrivacyNoticeLinkProps } from "../interfaces/IPrivacyNoticeLinkProps.ts";

/**
 * The link to the privacy notice in the language of the screen, below the
 * card of the screens without the console. It opens a tab of its own, so
 * what was entered stays.
 *
 * @param props See {@link IPrivacyNoticeLinkProps}.
 * @returns The link.
 */
export function PrivacyNoticeLink({ language, urls }: IPrivacyNoticeLinkProps): JSX.Element {
  const t = useAuthText(language);
  return (
    <Link href={urls[language]} target="_blank" rel="noreferrer" variant="muted" className="underline">
      {t.fixed("privacyNotice")}
    </Link>
  );
}
