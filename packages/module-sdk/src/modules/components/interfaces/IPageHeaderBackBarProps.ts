import type { ReactNode, RefObject } from "react";
import type { IPageBackBarProps } from "./IPageBackBarProps.ts";

/** Props of {@link PageHeaderBackBar}. */
export interface IPageHeaderBackBarProps {
  /** The parent page's name and a link to it. */
  readonly back: Omit<IPageBackBarProps, "title">;
  /** The heading of the page. */
  readonly title: ReactNode;
  /** The `<h1>` whose place the bar takes once it has scrolled away. */
  readonly heading: RefObject<HTMLHeadingElement | null>;
}
