import type { ComponentProps, ReactNode } from "react";
import type { IPageBackBarProps } from "./IPageBackBarProps.ts";

/** Props of {@link PageHeader}. */
export interface IPageHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  /** The heading of the page. */
  readonly title: ReactNode;
  /** Text below the heading. */
  readonly description?: ReactNode;
  /** Primary actions on the right. */
  readonly actions?: ReactNode;
  /** Shown above the title, usually a `Breadcrumb`. */
  readonly breadcrumb?: ReactNode;
  /** The way back in a bar that stays at the top, for pages below another one: the parent page's name and a link to it. */
  readonly back?: Omit<IPageBackBarProps, "title">;
}
