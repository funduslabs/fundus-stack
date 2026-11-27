import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { Children, type ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

const avatarVariants = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-medium text-white bg-linear-to-b from-white/20 to-white/0 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.3),inset_0_0_0_1px_rgb(0_0_0/0.12)]",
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

const palette = [
  "bg-indigo-600",
  "bg-sky-700",
  "bg-teal-700",
  "bg-emerald-700",
  "bg-amber-700",
  "bg-orange-700",
  "bg-rose-600",
  "bg-fuchsia-700",
  "bg-violet-600",
  "bg-slate-600",
] as const;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

function colorFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length] ?? palette[0];
}

export interface AvatarProps
  extends Omit<ComponentProps<typeof AvatarPrimitive.Root>, "children">, VariantProps<typeof avatarVariants> {
  /** Person or entity shown; used for the image alt text and the initials fallback. */
  name: string;
  src?: string | undefined;
}

/** A picture of a user, team or service, falling back to coloured initials. */
export function Avatar({ name, src, size, shape, className, ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size, shape }), colorFor(name), className)}
      {...props}
    >
      {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback delayMs={src ? 400 : 0} className="leading-none">
        <span aria-hidden="true">{initials(name)}</span>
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
export function AvatarGroup({ max, size = "md", className, children, ...props }: AvatarGroupProps) {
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
          +{hidden}
        </span>
      )}
    </div>
  );
}
