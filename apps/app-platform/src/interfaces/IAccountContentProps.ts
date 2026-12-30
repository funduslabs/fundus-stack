import type { ReactNode, RefObject } from "react";
import type { IAccountArea } from "./IAccountArea.ts";

/** Props of `AccountContent`. */
export interface IAccountContentProps {
  /** The area that shows. */
  readonly area: IAccountArea;
  /** The part that scrolls, which gets the focus when the account opens. */
  readonly contentRef: RefObject<HTMLElement | null>;
  /** What the area shows. */
  readonly children: ReactNode;
}
