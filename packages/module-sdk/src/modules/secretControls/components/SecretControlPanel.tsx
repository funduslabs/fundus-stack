import { type JSX, useEffect, useRef } from "react";
import { PopoverContent } from "../../components/components/Popover.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretControlPanelProps } from "../interfaces/ISecretControlPanelProps.ts";

/**
 * The popover of a `SecretControl`. When its view changes, the element that
 * had the focus is gone, so the first input of the new view gets it.
 *
 * @param props See {@link ISecretControlPanelProps}.
 * @returns The popover, without a frame around the picker and with room around the form.
 */
export function SecretControlPanel({ view, children }: ISecretControlPanelProps): JSX.Element {
  const t = useUiTranslation();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.querySelector("input")?.focus();
  }, [view]);
  return (
    <PopoverContent
      ref={panel}
      align="start"
      aria-label={t("secretControl.choose")}
      className="w-96 max-w-[calc(100vw-1rem)] p-0 [&_[data-slot=secret-create-form]]:p-4 [&_[data-slot=secret-picker]]:border-0"
    >
      {children}
    </PopoverContent>
  );
}
