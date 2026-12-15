import { Check, Copy } from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { IconButton, type IconButtonProps } from "./IconButton.tsx";

export interface CopyButtonProps extends Omit<IconButtonProps, "icon" | "label" | "onClick" | "onCopy"> {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name of the button; "Copy" in the page's language by default. */
  label?: string;
  /** Accessible name and announcement after copying; "Copied" in the page's language by default. */
  copiedLabel?: string;
  /** Announced when the clipboard is unavailable or access is denied; "Could not copy" in the page's language by default. */
  failedLabel?: string;
  /** Called after the value was written to the clipboard. */
  onCopied?: (value: string) => void;
}

/** Copies a value (an ID, a URL, a token) to the clipboard and confirms it. */
export function CopyButton({
  value,
  label,
  copiedLabel,
  failedLabel,
  onCopied,
  size = "sm",
  ...props
}: CopyButtonProps): JSX.Element {
  const t = useUiTranslation();
  const copiedText = copiedLabel ?? t("copyButton.copied");
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copied = state === "copied";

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
        label={copied ? copiedText : (label ?? t("copyButton.copy"))}
        icon={copied ? <Check className="text-success" /> : <Copy />}
        size={size}
        onClick={() => void copy()}
        {...props}
      />
      <output className={state === "failed" ? "text-sm text-danger-fg" : "sr-only"}>
        {copied ? copiedText : state === "failed" ? (failedLabel ?? t("copyButton.failed")) : ""}
      </output>
    </>
  );
}
