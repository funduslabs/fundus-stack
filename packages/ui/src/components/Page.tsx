import { ArrowLeft } from "lucide-react";
import { Slot } from "radix-ui";
import type { JSX } from "react";
import type { IPageHeaderProps } from "../interfaces/IPageHeaderProps.ts";
import type { IPageProps } from "../interfaces/IPageProps.ts";
import type { IPageSectionProps } from "../interfaces/IPageSectionProps.ts";
import { cn } from "../services/cn.ts";

/**
 * The padded content of a page inside `AppShellBody`, as wide as the window.
 *
 * @param props See {@link IPageProps}.
 * @returns The page.
 */
export function Page({ width: _width, className, ...props }: IPageProps): JSX.Element {
  return <div data-slot="page" className={cn("w-full px-5 py-8 md:px-10 md:py-10", className)} {...props} />;
}

/**
 * The title block of a page. Renders the page's `<h1>`.
 *
 * @param props See {@link IPageHeaderProps}.
 * @returns The header, with the back link, the breadcrumb, the title, the description and the actions.
 */
export function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  back,
  className,
  children,
  ...props
}: IPageHeaderProps): JSX.Element {
  return (
    <div data-slot="page-header" className={cn("mb-8 flex flex-col gap-3", className)} {...props}>
      {back && (
        <Slot.Root
          data-slot="page-header-back"
          className="inline-flex w-fit items-center gap-1 rounded-xs text-sm text-fg-muted hover:text-fg focus-ring [&_svg]:size-4"
        >
          <ArrowLeft aria-hidden="true" />
          <Slot.Slottable>{back.link}</Slot.Slottable>
          {back.label}
        </Slot.Root>
      )}
      {breadcrumb}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-display font-medium tracking-display text-balance text-fg">{title}</h1>
          {description && <p className="max-w-2xl text-md text-fg-muted">{description}</p>}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap">{actions}</div>
        )}
      </div>
      {children}
    </div>
  );
}

/**
 * A titled section of a page, separated from the previous one by a line.
 *
 * @param props See {@link IPageSectionProps}.
 * @returns The section, with its heading and content.
 */
export function PageSection({
  title,
  description,
  actions,
  layout = "stacked",
  className,
  children,
  ...props
}: IPageSectionProps): JSX.Element {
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
      <div
        className={cn(
          "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
          layout === "stacked" && "mb-5",
        )}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-md font-display font-medium tracking-display text-fg">{title}</h2>
          {description && <p className="text-base text-fg-muted">{description}</p>}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap">{actions}</div>
        )}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
