import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import { CopyButton } from "./CopyButton.tsx";

export interface CodeBlockProps extends Omit<ComponentProps<"pre">, "children"> {
  code: string;
  /** Shows a copy button in the corner. */
  copyable?: boolean;
  copyLabel?: string;
}

/** Preformatted code or configuration, without syntax highlighting. */
export function CodeBlock({
  code,
  copyable = true,
  copyLabel,
  className,
  ...props
}: CodeBlockProps): JSX.Element {
  return (
    <div data-slot="code-block" className="group/code relative">
      <pre
        className={cn(
          "overflow-x-auto rounded-lg border border-border bg-surface-sunken p-3 pr-10 font-mono text-sm leading-relaxed text-fg shadow-sunken",
          className,
        )}
        {...props}
      >
        <code>{code}</code>
      </pre>
      {copyable && (
        <CopyButton
          value={code}
          {...(copyLabel ? { label: copyLabel } : {})}
          className="absolute top-2 right-2 opacity-0 group-hover/code:opacity-100 focus-visible:opacity-100"
        />
      )}
    </div>
  );
}
