import { BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { ISourcePathLevelProps } from "../interfaces/ISourcePathLevelProps.ts";

/**
 * A level above the open path of a secret source, as a button that opens it.
 *
 * @param props The level and what opens it.
 * @returns The item of the breadcrumb and its separator.
 */
export function SourcePathLevel({ level, name, onPathChange }: ISourcePathLevelProps): JSX.Element {
  function handleClick(): void {
    onPathChange(level);
  }
  return (
    <>
      <BreadcrumbItem>
        <BreadcrumbLink asChild>
          <button type="button" onClick={handleClick}>
            {name}
          </button>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
    </>
  );
}
