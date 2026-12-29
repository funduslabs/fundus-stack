import { Tooltip as TooltipPrimitive } from "radix-ui";
import { type JSX, useContext } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import type { ITooltipProps } from "../interfaces/ITooltipProps.ts";
import type { ITooltipProviderProps } from "../interfaces/ITooltipProviderProps.ts";
import { TooltipProviderContext } from "../providers/TooltipProviderContext.ts";
import { cn } from "../services/cn.ts";
import { KbdShortcut } from "./Kbd.tsx";

/**
 * Shares one hover delay between the tooltips inside. Place it once near the root of the app so moving
 * between tooltips is instant; tooltips also work without it.
 *
 * @param props See {@link ITooltipProviderProps}; the delay is 400 ms by default.
 * @returns The provider.
 */
export function TooltipProvider({ children, delayDuration = 400 }: ITooltipProviderProps): JSX.Element {
  return (
    <TooltipProviderContext.Provider value={true}>
      <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={300}>
        {children}
      </TooltipPrimitive.Provider>
    </TooltipProviderContext.Provider>
  );
}

/**
 * A short hint for a control. Supplementary only: never put information
 * here that users cannot get otherwise (touch devices do not show tooltips).
 *
 * @param props See {@link ITooltipProps}.
 * @returns The element and, while open, the tooltip in a portal.
 */
export function Tooltip({
  children,
  content,
  shortcut,
  side = "top",
  align = "center",
  className,
  ...rootProps
}: ITooltipProps): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  const hasProvider = useContext(TooltipProviderContext);
  const tooltip = (
    <TooltipPrimitive.Root {...rootProps}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          {...neverRecordMark}
          data-theme="dark"
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            "z-50 flex max-w-xs items-center gap-2 rounded-md border border-border bg-surface-raised px-2.5 py-1.5 text-sm text-fg shadow-popover",
            "origin-(--radix-tooltip-content-transform-origin) data-[state=closed]:animate-pop-out data-[state=delayed-open]:animate-pop-in data-[state=instant-open]:animate-fade-in",
            className,
          )}
        >
          <span>{content}</span>
          {shortcut && <KbdShortcut keys={shortcut} className="-my-0.5" />}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
  return hasProvider ? tooltip : <TooltipPrimitive.Provider>{tooltip}</TooltipPrimitive.Provider>;
}
