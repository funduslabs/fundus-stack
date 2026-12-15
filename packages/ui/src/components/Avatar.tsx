import { Avatar as AvatarPrimitive } from "radix-ui";
import { Children, type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IAvatarGroupProps } from "../interfaces/IAvatarGroupProps.ts";
import type { IAvatarProps } from "../interfaces/IAvatarProps.ts";
import { avatarVariants } from "../services/avatarVariants.ts";
import { cn } from "../services/cn.ts";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/**
 * A picture of a user, team or service, falling back to initials on green.
 *
 * @param props See {@link IAvatarProps}.
 * @returns The avatar.
 */
export function Avatar({ name, src, size, shape, className, ...props }: IAvatarProps): JSX.Element {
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

/**
 * Overlapping avatars, e.g. the members of a team.
 *
 * @param props See {@link IAvatarGroupProps}.
 * @returns The avatars, and a "+N" counter for those left out.
 */
export function AvatarGroup({
  max,
  size = "md",
  className,
  children,
  ...props
}: IAvatarGroupProps): JSX.Element {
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
