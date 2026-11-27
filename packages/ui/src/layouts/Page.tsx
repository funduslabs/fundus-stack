import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn.ts";

const widths = {
  narrow: "max-w-2xl",
  default: "max-w-5xl",
  wide: "max-w-7xl",
  full: "max-w-none",
} as const;

export interface PageProps extends ComponentProps<"div"> {
  width?: keyof typeof widths;
}

/** Centred, padded content column inside `AppShellBody`. */
export function Page({ width = "default", className, ...props }: PageProps) {
  return (
    <div
      data-slot="page"
      className={cn("mx-auto w-full px-5 py-8 md:px-10 md:py-10", widths[width], className)}
      {...props}
    />
  );
}

export interface PageHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Primary actions on the right. */
  actions?: ReactNode;
  /** Shown above the title, usually a `Breadcrumb`. */
  breadcrumb?: ReactNode;
}

/** The title block of a page. Renders the page's `<h1>`. */
export function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  className,
  children,
  ...props
}: PageHeaderProps) {
  return (
    <div data-slot="page-header" className={cn("mb-8 flex flex-col gap-3", className)} {...props}>
      {breadcrumb}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-display font-medium tracking-display text-balance text-fg">{title}</h1>
          {description && <p className="max-w-2xl text-md text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export interface PageSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** `split` puts the heading in a column left of the content, as on settings pages. */
  layout?: "stacked" | "split";
}

/** A titled section of a page, separated from the previous one by a line. */
export function PageSection({
  title,
  description,
  actions,
  layout = "stacked",
  className,
  children,
  ...props
}: PageSectionProps) {
  return (
    <section
      data-slot="page-section"
      className={cn(
        "rule-t py-8 first:border-t-0 first:pt-0 first:shadow-none",
        layout === "split" && "grid gap-4 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-10",
        className,
      )}
      {...props}
    >
      <div className={cn("flex items-start justify-between gap-4", layout === "stacked" && "mb-5")}>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-md font-display font-medium tracking-display text-fg">{title}</h2>
          {description && <p className="text-base text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
