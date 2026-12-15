import type { ComponentProps, ReactElement, ReactNode } from "react";

export interface IPageHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Primary actions on the right. */
  actions?: ReactNode;
  /** Shown above the title, usually a `Breadcrumb`. */
  breadcrumb?: ReactNode;
  /** A back link above the breadcrumb, for pages below another one: the parent page's name and a link to it (e.g. a router link without children). */
  back?: { label: string; link: ReactElement };
}
