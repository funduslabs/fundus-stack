import type { ReactNode } from "react";
import type { IAccountArea } from "./IAccountArea.ts";

/** Props of `AccountDialog`. */
export interface IAccountDialogProps {
  /** What each area shows; only the open one is rendered. */
  readonly areas: Readonly<Record<IAccountArea, ReactNode>>;
}
