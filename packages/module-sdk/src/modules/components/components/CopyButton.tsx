import { Check, Copy } from "lucide-react";
import type { JSX } from "react";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ICopyButtonProps } from "../interfaces/ICopyButtonProps.ts";
import { IconButton } from "./IconButton.tsx";

/**
 * Copies a value (an ID, a URL, a token) to the clipboard and confirms it.
 *
 * @param props See {@link ICopyButtonProps}.
 * @returns The button, and a live region that announces the result.
 */
export function CopyButton({
  value,
  label,
  copiedLabel,
  failedLabel,
  onCopied,
  size = "sm",
  ...props
}: ICopyButtonProps): JSX.Element {
  const t = useUiTranslation();
  const copiedText = copiedLabel ?? t("copyButton.copied");
  const [state, copy] = useCopyToClipboard(value, onCopied);
  const isCopied = state === "copied";
  function handleClick(): void {
    void copy();
  }
  return (
    <>
      <IconButton
        label={isCopied ? copiedText : (label ?? t("copyButton.copy"))}
        icon={isCopied ? <Check className="text-success" /> : <Copy />}
        size={size}
        onClick={handleClick}
        {...props}
      />
      <output className={state === "failed" ? "text-sm text-danger-fg" : "sr-only"}>
        {isCopied ? copiedText : state === "failed" ? (failedLabel ?? t.fixed("copyButton.failed")) : ""}
      </output>
    </>
  );
}
