import type { JSX } from "react";
import type { ICodeBlockProps } from "../interfaces/ICodeBlockProps.ts";
import { cn } from "../services/cn.ts";
import { CopyButton } from "./CopyButton.tsx";

/** Preformatted code or configuration, without syntax highlighting. */
export function CodeBlock({
  code,
  isCopyable = true,
  copyLabel,
  className,
  ...props
}: ICodeBlockProps): JSX.Element {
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
      {isCopyable && (
        <CopyButton
          value={code}
          {...(copyLabel ? { label: copyLabel } : {})}
          className="absolute top-2 right-2 opacity-0 group-hover/code:opacity-100 focus-visible:opacity-100"
        />
      )}
    </div>
  );
}
