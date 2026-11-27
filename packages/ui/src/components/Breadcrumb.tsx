import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

export interface BreadcrumbProps extends ComponentProps<"nav"> {
  /** Accessible name of the navigation landmark. */
  "aria-label"?: string;
}

/** Where the current page sits in the hierarchy. */
export function Breadcrumb({ "aria-label": ariaLabel = "Breadcrumb", className, ...props }: BreadcrumbProps) {
  return (
    <nav data-slot="breadcrumb" aria-label={ariaLabel} className={cn("min-w-0", className)} {...props} />
  );
}

export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      className={cn("flex min-w-0 flex-wrap items-center gap-1 text-base text-fg-muted", className)}
      {...props}
    />
  );
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li className={cn("inline-flex min-w-0 items-center gap-1", className)} {...props} />;
}

export interface BreadcrumbLinkProps extends ComponentProps<"a"> {
  /** Render your router's link component. */
  asChild?: boolean;
}

export function BreadcrumbLink({ asChild = false, className, ...props }: BreadcrumbLinkProps) {
  const Component = asChild ? Slot.Root : "a";
  return (
    <Component
      className={cn("truncate rounded-xs transition-colors hover:text-fg focus-ring", className)}
      {...props}
    />
  );
}

export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return <span aria-current="page" className={cn("truncate font-medium text-fg", className)} {...props} />;
}

export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<"li">) {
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
