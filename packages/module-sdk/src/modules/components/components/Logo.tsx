import { Avatar as AvatarPrimitive } from "radix-ui";
import type { JSX } from "react";
import { LOGO_SIZES } from "../constants/LOGO_SIZES.ts";
import type { ILogoProps } from "../interfaces/ILogoProps.ts";
import { cn } from "../services/cn.ts";
import { Avatar } from "./Avatar.tsx";

/**
 * The logo of an organization, whole and in its own proportions, on the
 * background it can be seen on in both themes. Falls back to the initials of
 * a square `Avatar`.
 *
 * @param props See {@link ILogoProps}.
 * @returns The logo, or the initials.
 */
export function Logo({
  name,
  src,
  background = "light",
  size = "md",
  isDecorative = false,
  className,
  ...props
}: ILogoProps): JSX.Element {
  return (
    <AvatarPrimitive.Root
      data-slot="logo"
      aria-hidden={isDecorative || undefined}
      className={cn("inline-flex shrink-0", className)}
      {...props}
    >
      {src !== undefined && (
        <AvatarPrimitive.Image
          src={src}
          alt={isDecorative ? "" : name}
          data-background={background}
          className={cn(
            "w-auto rounded-md border border-border object-contain p-px",
            background === "dark" ? "bg-[#18181b]" : "bg-white",
            LOGO_SIZES[size],
          )}
        />
      )}
      <AvatarPrimitive.Fallback className="inline-flex">
        <Avatar name={name} shape="square" size={size} />
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
