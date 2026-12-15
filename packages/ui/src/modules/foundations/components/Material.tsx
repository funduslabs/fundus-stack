import type { JSX } from "react";
import type { IMaterialProps } from "../interfaces/IMaterialProps.ts";

/**
 * One material on the foundations pages of Storybook.
 *
 * @param props See {@link IMaterialProps}.
 * @returns The material's name and utility above its examples.
 */
export function Material({ name, utility, children }: IMaterialProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-md font-medium">{name}</h2>
        <code className="font-mono text-xs text-fg-muted">{utility}</code>
      </div>
      {children}
    </div>
  );
}
