import type { ComponentProps, JSX } from "react";
import { CARD_FOOTER_TONES } from "../constants/CARD_FOOTER_TONES.ts";
import type { ICardFooterProps } from "../interfaces/ICardFooterProps.ts";
import type { ICardHeaderProps } from "../interfaces/ICardHeaderProps.ts";
import type { ICardProps } from "../interfaces/ICardProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A container that groups related content.
 *
 * @param props See {@link ICardProps}.
 * @returns The card.
 */
export function Card({
  variant = "raised",
  isNotched = false,
  className,
  ...props
}: ICardProps): JSX.Element {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col rounded-xl border text-fg",
        isNotched && "notch",
        variant === "raised" && "border-border bg-surface shadow-card",
        variant === "outline" && "border-border bg-surface",
        variant === "sunken" && "border-border-subtle bg-surface-sunken shadow-sunken",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The top of a card: its title, a description and actions on the right.
 *
 * @param props See {@link ICardHeaderProps}.
 * @returns The header.
 */
export function CardHeader({
  title,
  description,
  actions,
  titleAs: Title = "h3",
  className,
  children,
  ...props
}: ICardHeaderProps): JSX.Element {
  return (
    <div
      data-slot="card-header"
      className={cn("flex items-start gap-4 px-5 pt-5 pb-2 last:pb-5", className)}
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

/**
 * The main content of a card, padded to line up with the header.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The content.
 */
export function CardContent({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div data-slot="card-content" className={cn("px-5 py-2 last:pb-5", className)} {...props} />;
}

/**
 * The bottom strip of a card, edge to edge: actions, or a notice about the card.
 *
 * @param props See {@link ICardFooterProps}.
 * @returns The footer.
 */
export function CardFooter({ tone = "neutral", className, ...props }: ICardFooterProps): JSX.Element {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "mt-4 flex items-center gap-2 rounded-b-xl px-5 py-3.5",
        // Two footers stack without a gap; only the last one has the round corners of the card.
        "not-last:rounded-b-none [[data-slot=card-footer]+&]:mt-0",
        CARD_FOOTER_TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
