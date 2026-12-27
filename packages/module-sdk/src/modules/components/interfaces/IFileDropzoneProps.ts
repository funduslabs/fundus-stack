import type { ReactNode } from "react";

/** Props of {@link FileDropzone}. */
export interface IFileDropzoneProps {
  /** What the box does, e.g. "Upload Logo"; with the hint the accessible name of the button. */
  readonly title: string;
  /** How to use it and which files fit, e.g. "Drag an image here, or click to choose one." */
  readonly hint?: ReactNode;
  /** Accessible name of the file input itself, e.g. "Logo file". */
  readonly label: string;
  /** The icon of the title; an upload arrow by default. */
  readonly icon?: ReactNode;
  /** The files the picker offers, as in `accept` of an input. A dropped file is not checked against it. */
  readonly accept?: string;
  /** Whether no file is taken now. */
  readonly disabled?: boolean;
  /** Classes of the box. */
  readonly className?: string;
  /** Receives the file dropped or chosen; of several dropped at once, the first. */
  readonly onFile: (file: File) => void;
}
