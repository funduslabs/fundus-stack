import type { JSX } from "react";
import type { IFileDropzoneProps } from "../interfaces/IFileDropzoneProps.ts";

/**
 * What a `FileDropzone` shows: its icon, title and hint.
 *
 * @param props See {@link IFileDropzoneProps}.
 * @returns The content.
 */
export function FileDropzoneContent({
  title,
  hint,
  icon,
}: Pick<IFileDropzoneProps, "title" | "hint" | "icon">): JSX.Element {
  return (
    <>
      <span aria-hidden="true" className="mb-1.5 text-fg-muted [&_svg]:size-5">
        {icon}
      </span>
      <span className="text-base font-medium text-fg">{title}</span>
      {hint !== undefined && <span className="text-sm text-balance text-fg-muted">{hint}</span>}
    </>
  );
}
