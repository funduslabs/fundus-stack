import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";

export interface BreadcrumbProps extends ComponentProps<"nav"> {
  /** Accessible name of the navigation landmark; "Breadcrumb" in the page's language by default. */
  "aria-label"?: string;
}

/** Where the current page sits in the hierarchy. */
export function Breadcrumb({ "aria-label": ariaLabel, className, ...props }: BreadcrumbProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <nav
      data-slot="breadcrumb"
      aria-label={ariaLabel ?? t("breadcrumb.label")}
      className={cn("min-w-0", className)}
      {...props}
    />
  );
}

export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">): JSX.Element {
  return (
    <ol
      className={cn("flex min-w-0 flex-wrap items-center gap-1 text-base text-fg-muted", className)}
      {...props}
    />
  );
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">): JSX.Element {
  return <li className={cn("inline-flex min-w-0 items-center gap-1", className)} {...props} />;
}

export interface BreadcrumbLinkProps extends ComponentProps<"a"> {
  /** Render your router's link component. */
  asChild?: boolean;
}

export function BreadcrumbLink({ asChild = false, className, ...props }: BreadcrumbLinkProps): JSX.Element {
  const Component = asChild ? Slot.Root : "a";
  return (
    <Component
      className={cn("truncate rounded-xs transition-colors hover:text-fg focus-ring", className)}
      {...props}
    />
  );
}

export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">): JSX.Element {
  return <span aria-current="page" className={cn("truncate font-medium text-fg", className)} {...props} />;
}

export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<"li">): JSX.Element {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn("text-fg-subtle [&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}
