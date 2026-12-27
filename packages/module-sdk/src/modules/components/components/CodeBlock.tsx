import type { JSX } from "react";
import type { ICodeBlockProps } from "../interfaces/ICodeBlockProps.ts";
import { cn } from "../services/cn.ts";
import { CopyButton } from "./CopyButton.tsx";

/**
 * Preformatted code or configuration, without syntax highlighting.
 *
 * @param props See {@link ICodeBlockProps}.
 * @returns The block, with a copy button unless `isCopyable` is `false`.
 */
export function CodeBlock({
  code,
  isCopyable = true,
  copyLabel,
  className,
  ...props
}: ICodeBlockProps): JSX.Element {
  return (
    <div data-slot="code-block" className="group/code relative">
      {/* Focusable, so a keyboard can scroll a line wider than the block (WCAG 2.1.1). */}
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling block must take focus (axe scrollable-region-focusable)
        tabIndex={0}
        className={cn(
          "overflow-x-auto rounded-lg border border-border bg-surface-sunken p-3 pr-10 font-mono text-sm leading-relaxed text-fg shadow-sunken focus-ring",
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
