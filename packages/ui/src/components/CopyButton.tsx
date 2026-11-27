import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { IconButton, type IconButtonProps } from "./IconButton.tsx";

export interface CopyButtonProps extends Omit<IconButtonProps, "icon" | "label" | "onClick" | "onCopy"> {
  /** Text written to the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  /** Called after the value was written to the clipboard. */
  onCopied?: (value: string) => void;
}

/** Copies a value (an ID, a URL, a token) to the clipboard and confirms it. */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  onCopied,
  size = "sm",
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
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
      <output className="sr-only">{copied ? copiedLabel : ""}</output>
    </>
  );
}
