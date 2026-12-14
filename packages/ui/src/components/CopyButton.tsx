import { Check, Copy } from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { IconButton, type IconButtonProps } from "./IconButton.tsx";

export interface CopyButtonProps extends Omit<IconButtonProps, "icon" | "label" | "onClick" | "onCopy"> {
  /** Text written to the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  /** Announced when the clipboard is unavailable or access is denied. */
  failedLabel?: string;
  /** Called after the value was written to the clipboard. */
  onCopied?: (value: string) => void;
}

/** Copies a value (an ID, a URL, a token) to the clipboard and confirms it. */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  onCopied,
  size = "sm",
  ...props
}: CopyButtonProps): JSX.Element {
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
        label={copied ? copiedLabel : label}
        icon={copied ? <Check className="text-success" /> : <Copy />}
        size={size}
        onClick={() => void copy()}
        {...props}
      />
      <output className={state === "failed" ? "text-sm text-danger-fg" : "sr-only"}>
        {copied ? copiedLabel : state === "failed" ? failedLabel : ""}
      </output>
    </>
  );
}
