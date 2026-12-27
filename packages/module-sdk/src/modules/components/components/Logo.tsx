import { Avatar as AvatarPrimitive } from "radix-ui";
import { type JSX, type SyntheticEvent, useState } from "react";
import { LOGO_SIZES } from "../constants/LOGO_SIZES.ts";
import type { ILogoProps } from "../interfaces/ILogoProps.ts";
import { cn } from "../services/cn.ts";
import { hasOwnBackground } from "../services/hasOwnBackground.ts";
import { Avatar } from "./Avatar.tsx";

/**
 * The logo of an organization, whole and in its own proportions. A
 * transparent one is on a light grey box, the same in both themes; one that
 * brings its own background has no box. Falls back to the initials of a
 * square `Avatar`.
 *
 * @param props See {@link ILogoProps}.
 * @returns The logo, or the initials.
 */
export function Logo({
  name,
  src,
  size = "md",
  isDecorative = false,
  className,
  ...props
}: ILogoProps): JSX.Element {
  const [hasBox, setHasBox] = useState(false);
  function handleLoad(event: SyntheticEvent<HTMLImageElement>): void {
    setHasBox(!hasOwnBackground(event.currentTarget));
  }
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
          className={cn("w-auto rounded-md object-contain", hasBox && "bg-[#d9d8d2] p-0.5", LOGO_SIZES[size])}
          onLoad={handleLoad}
        />
      )}
      <AvatarPrimitive.Fallback className="inline-flex">
        <Avatar name={name} shape="square" size={size} />
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
