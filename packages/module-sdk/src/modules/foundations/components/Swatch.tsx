import type { JSX } from "react";
import type { ISwatchProps } from "../interfaces/ISwatchProps.ts";

/**
 * One colour token on the foundations pages of Storybook.
 *
 * @param props See {@link ISwatchProps}.
 * @returns A filled tile with the token's name below it.
 */
export function Swatch({ name, className }: ISwatchProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <div className={`h-14 rounded-lg border border-border ${className}`} />
      <code className="font-mono text-sm text-fg-muted">{name}</code>
    </div>
  );
}
