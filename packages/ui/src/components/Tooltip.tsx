import { Tooltip as TooltipPrimitive } from "radix-ui";
import { createContext, type JSX, type ReactNode, useContext } from "react";
import { cn } from "../services/cn.ts";
import { KbdShortcut } from "./Kbd.tsx";

const ProviderContext = createContext(false);

export interface TooltipProviderProps {
  children: ReactNode;
  /** Hover delay before the first tooltip opens, in ms. */
  delayDuration?: number;
}

/**
 * Place once near the root of the app so moving between tooltips is instant.
 * Tooltips also work without it.
 */
export function TooltipProvider({ children, delayDuration = 400 }: TooltipProviderProps): JSX.Element {
  return (
    <ProviderContext.Provider value={true}>
      <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={300}>
        {children}
      </TooltipPrimitive.Provider>
    </ProviderContext.Provider>
  );
}

export interface TooltipProps {
  /** The element that shows the tooltip on hover and keyboard focus. Must be focusable. */
  children: ReactNode;
  content: ReactNode;
  /** Keyboard shortcut shown next to the content, e.g. `["⌘", "K"]`. */
  shortcut?: readonly string[];
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A short hint for a control. Supplementary only: never put information
 * here that users cannot get otherwise (touch devices do not show tooltips).
 */
export function Tooltip({
  children,
  content,
  shortcut,
  side = "top",
  align = "center",
  className,
  ...rootProps
}: TooltipProps): JSX.Element {
  const hasProvider = useContext(ProviderContext);
  const tooltip = (
    <TooltipPrimitive.Root {...rootProps}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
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
