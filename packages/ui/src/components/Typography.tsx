import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import type { ClassProp } from "class-variance-authority/types";

const headingVariants: (
  props?: {
    size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | null | undefined;
  } & ClassProp,
) => string = cva("font-display font-medium tracking-display text-fg text-balance", {
  variants: {
    size: {
      sm: "text-md",
      md: "text-lg",
      lg: "text-xl",
      xl: "text-2xl",
      "2xl": "text-3xl",
      "3xl": "text-4xl",
    },
  },
});

const defaultHeadingSize = { 1: "xl", 2: "lg", 3: "md", 4: "sm", 5: "sm", 6: "sm" } as const;

export interface HeadingProps extends ComponentProps<"h2">, VariantProps<typeof headingVariants> {
  /** Document outline level (h1–h6). Visual size is independent, via `size`. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export function Heading({ level = 2, size, className, ...props }: HeadingProps): JSX.Element {
  const Tag = `h${level}` as const;
  return (
    <Tag
      data-slot="heading"
      className={cn(headingVariants({ size: size ?? defaultHeadingSize[level] }), className)}
      {...props}
    />
  );
}

const textVariants: (
  props?: {
    size?: "xs" | "sm" | "base" | "md" | "lg" | null | undefined;
    tone?: "default" | "muted" | "data" | "accent" | "success" | "warning" | "danger" | null | undefined;
    weight?: "regular" | "medium" | "semibold" | null | undefined;
  } & ClassProp,
) => string = cva("", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      base: "text-base",
      md: "text-md",
      lg: "text-lg",
    },
    tone: {
      default: "text-fg",
      muted: "text-fg-muted",
      data: "text-data-fg",
      accent: "text-accent-fg",
      success: "text-success-fg",
      warning: "text-warning-fg",
      danger: "text-danger-fg",
    },
    weight: {
      regular: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { size: "base", tone: "default" },
});

export interface TextProps extends ComponentProps<"p">, VariantProps<typeof textVariants> {
  as?: "p" | "span" | "div" | "small" | "strong";
}

/** Body text in the stack's type scale. */
export function Text({ as = "p", size, tone, weight, className, ...props }: TextProps): JSX.Element {
  // All allowed tags share the HTMLElement props used here.
  const Tag = as as "p";
  return <Tag data-slot="text" className={cn(textVariants({ size, tone, weight }), className)} {...props} />;
}

/** Inline code, identifiers and IDs. */
export function Code({ className, ...props }: ComponentProps<"code">): JSX.Element {
  return (
    <code
      data-slot="code"
      className={cn(
        "rounded-sm border border-border-subtle bg-surface-sunken px-1 py-px font-mono text-[0.9em] text-fg",
        className,
      )}
      {...props}
    />
  );
}
