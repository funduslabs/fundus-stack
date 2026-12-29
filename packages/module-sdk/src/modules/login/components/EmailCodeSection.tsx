import { type JSX, useState } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Separator } from "../../components/components/Separator.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IEmailCodeSectionProps } from "../interfaces/IEmailCodeSectionProps.ts";
import { EmailForm } from "./EmailForm.tsx";

/**
 * The email form below the single sign-on buttons. With single sign-on
 * enforced, the form is for emergency accounts only, behind an extra click.
 *
 * @param props See {@link IEmailCodeSectionProps}.
 * @returns The form, or the button that opens it.
 */
export function EmailCodeSection(props: IEmailCodeSectionProps): JSX.Element {
  const { method, hasSso } = props;
  const t = useUiTranslation();
  const [isBreakGlassOpen, setIsBreakGlassOpen] = useState(false);
  function handleBreakGlassClick(): void {
    setIsBreakGlassOpen(true);
  }
  if (Boolean(method.isBreakGlassOnly) && hasSso && !isBreakGlassOpen) {
    return (
      <Button
        variant="ghost"
        className="self-center"
        disabled={props.isPending}
        onClick={handleBreakGlassClick}
      >
        {t.fixed("loginScreen.breakGlass")}
      </Button>
    );
  }
  return (
    <>
      {hasSso && <Separator label={t.fixed("loginScreen.divider")} />}
      <EmailForm {...props} shouldFocus={isBreakGlassOpen} />
    </>
  );
}
