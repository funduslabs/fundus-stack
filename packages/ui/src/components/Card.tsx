import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";

export interface CardProps extends ComponentProps<"div"> {
  /** `raised` (default) floats on the canvas, `outline` is flat, `sunken` is recessed. */
  variant?: "raised" | "outline" | "sunken";
  /** Cut the top-right corner (ADR 0012), for cards that introduce a feature or product. */
  notched?: boolean;
}

/** A container that groups related content. */
export function Card({ variant = "raised", notched = false, className, ...props }: CardProps): JSX.Element {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col rounded-xl border text-fg",
        notched && "notch",
        variant === "raised" && "border-border bg-surface shadow-card",
        variant === "outline" && "border-border bg-surface",
        variant === "sunken" && "border-border-subtle bg-surface-sunken shadow-sunken",
        className,
      )}
      {...props}
    />
  );
}

export interface CardHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons or menus on the right. */
  actions?: ReactNode;
  /** Heading level of the title. */
  titleAs?: "h2" | "h3" | "h4";
}

export function CardHeader({
  title,
  description,
  actions,
  titleAs: Title = "h3",
  className,
  children,
  ...props
}: CardHeaderProps): JSX.Element {
  return (
    <div
      data-slot="card-header"
      className={cn("flex items-start gap-4 px-5 pt-5 pb-2", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && (
          <Title className="text-md font-display font-medium tracking-display text-fg">{title}</Title>
        )}
        {description && <p className="text-base text-fg-muted">{description}</p>}
        {children}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
    </div>
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div data-slot="card-content" className={cn("px-5 py-2 last:pb-5", className)} {...props} />;
}

const footerTones = {
  neutral: "rule-t bg-surface-sunken/60",
  warning: "border-t border-warning/30 bg-warning-subtle [&>svg]:text-warning",
  danger: "border-t border-danger/25 bg-danger-subtle [&>svg]:text-danger",
} as const;

export interface CardFooterProps extends ComponentProps<"div"> {
  /** `warning` and `danger` tint the footer, for a notice about the whole card, like a dialog footer. */
  tone?: keyof typeof footerTones;
}

/** The bottom strip of a card, edge to edge: actions, or a notice about the card. */
export function CardFooter({ tone = "neutral", className, ...props }: CardFooterProps): JSX.Element {
  return (
    <div
      data-slot="card-footer"
      className={cn("mt-4 flex items-center gap-2 rounded-b-xl px-5 py-3.5", footerTones[tone], className)}
      {...props}
    />
  );
}
