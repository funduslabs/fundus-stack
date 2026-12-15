import { Check, Copy } from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ICopyButtonProps } from "../interfaces/ICopyButtonProps.ts";
import { IconButton } from "./IconButton.tsx";

/** Copies a value (an ID, a URL, a token) to the clipboard and confirms it. */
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
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const isCopied = state === "copied";

  useEffect(() => {
    if (state !== "copied") return;
    const timeout = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timeout);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // No clipboard (insecure context) or access denied: say so, never log the value.
      setState("failed");
      return;
    }
    setState("copied");
    onCopied?.(value);
  };

  return (
    <>
      <IconButton
        label={isCopied ? copiedText : (label ?? t("copyButton.copy"))}
        icon={isCopied ? <Check className="text-success" /> : <Copy />}
        size={size}
        onClick={() => void copy()}
        {...props}
      />
      <output className={state === "failed" ? "text-sm text-danger-fg" : "sr-only"}>
        {isCopied ? copiedText : state === "failed" ? (failedLabel ?? t("copyButton.failed")) : ""}
      </output>
    </>
  );
}
