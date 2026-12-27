import { Upload } from "lucide-react";
import { type ChangeEvent, type JSX, useRef } from "react";
import { useFileDrop } from "../hooks/useFileDrop.ts";
import type { IFileDropzoneProps } from "../interfaces/IFileDropzoneProps.ts";
import { cn } from "../services/cn.ts";
import { FileDropzoneContent } from "./FileDropzoneContent.tsx";

/**
 * A dashed box that takes a file: dragged onto it, or chosen after a click,
 * a tap or by keyboard.
 *
 * @param props See {@link IFileDropzoneProps}.
 * @returns The box.
 */
export function FileDropzone(props: IFileDropzoneProps): JSX.Element {
  const { title, hint, label, icon = <Upload />, accept, disabled = false, className, onFile } = props;
  const input = useRef<HTMLInputElement>(null);
  const { isOver, handlers } = useFileDrop(disabled, onFile);
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const { currentTarget } = event;
    const [file] = currentTarget.files ?? [];
    if (file !== undefined) onFile(file);
    // So the same file can be chosen again.
    currentTarget.value = "";
  }
  return (
    <>
      <input ref={input} type="file" hidden accept={accept} aria-label={label} onChange={handleChange} />
      <button
        type="button"
        data-slot="file-dropzone"
        data-over={isOver || undefined}
        disabled={disabled}
        className={cn(
          "flex w-full flex-col items-center gap-1 rounded-md border border-dashed border-border-strong bg-field px-6 py-7 text-center focus-ring",
          "transition-colors duration-100 hover:border-fg-subtle hover:bg-control-hover disabled:cursor-not-allowed disabled:opacity-50",
          "data-over:border-accent data-over:bg-accent-subtle",
          className,
        )}
        onClick={() => input.current?.click()}
        {...handlers}
      >
        <FileDropzoneContent title={title} hint={hint} icon={icon} />
      </button>
    </>
  );
}
