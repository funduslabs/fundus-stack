import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { Children, type ComponentProps, type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";
import type { ClassProp } from "class-variance-authority/types";

const avatarVariants: (
  props?: {
    size?: "lg" | "xs" | "sm" | "md" | "xl" | null | undefined;
    shape?: "circle" | "square" | null | undefined;
  } & ClassProp,
) => string = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-medium text-white bg-[#1b7250]",
  {
    variants: {
      size: {
        xs: "size-4 text-[0.5rem]",
        sm: "size-5 text-[0.5625rem]",
        md: "size-6 text-[0.625rem]",
        lg: "size-8 text-sm",
        xl: "size-10 text-md",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-md",
      },
    },
    defaultVariants: { size: "md", shape: "circle" },
  },
);

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export interface AvatarProps
  extends Omit<ComponentProps<typeof AvatarPrimitive.Root>, "children">, VariantProps<typeof avatarVariants> {
  /** Person or entity shown; used for the image alt text and the initials fallback. */
  name: string;
  src?: string | undefined;
}

/** A picture of a user, team or service, falling back to initials on green. */
export function Avatar({ name, src, size, shape, className, ...props }: AvatarProps): JSX.Element {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size, shape }), className)}
      {...props}
    >
      {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback delayMs={src ? 400 : 0} className="leading-none">
        {/* As generated content, like a picture: not text that a button around it would have to name (WCAG 2.5.3). */}
        <span
          aria-hidden="true"
          data-initials={initials(name)}
          className="before:content-[attr(data-initials)]"
        />
        <span className="sr-only">{name}</span>
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  /** Show at most this many avatars, then a "+N" counter. */
  max?: number;
  size?: AvatarProps["size"];
}

/** Overlapping avatars, e.g. the members of a team. */
export function AvatarGroup({
  max,
  size = "md",
  className,
  children,
  ...props
}: AvatarGroupProps): JSX.Element {
  const t = useUiTranslation();
  const items = Children.toArray(children);
  const visible = max === undefined ? items : items.slice(0, max);
  const hidden = items.length - visible.length;
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex items-center -space-x-1 *:ring-2 *:ring-surface", className)}
      {...props}
    >
      {visible}
      {hidden > 0 && (
        <span
          className={cn(
            avatarVariants({ size, shape: "circle" }),
            "bg-surface-sunken text-fg-muted shadow-[inset_0_0_0_1px_var(--color-border)]",
          )}
        >
          {t("avatarGroup.more", { count: hidden })}
        </span>
      )}
    </div>
  );
}
