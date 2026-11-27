import { Tabs as TabsPrimitive } from "radix-ui";
import { type ComponentProps, createContext, useContext } from "react";
import { cn } from "../lib/cn.ts";

type TabsVariant = "underline" | "segmented";
const VariantContext = createContext<TabsVariant>("underline");

export const Tabs = TabsPrimitive.Root;

export interface TabsListProps extends ComponentProps<typeof TabsPrimitive.List> {
  /** `underline` for page sections, `segmented` for compact switches inside panels. */
  variant?: TabsVariant;
}

export function TabsList({ variant = "underline", className, ...props }: TabsListProps) {
  return (
    <VariantContext.Provider value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        className={cn(
          variant === "underline" && "engraved-b flex items-center gap-6",
          variant === "segmented" &&
            "inline-flex h-9 items-center gap-0.5 rounded-lg border border-border bg-surface-sunken p-0.5 shadow-sunken",
          className,
        )}
        {...props}
      />
    </VariantContext.Provider>
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = useContext(VariantContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap font-medium text-fg-muted transition-[color,background-color,box-shadow]",
        "hover:text-fg focus-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        variant === "underline" &&
          "relative h-11 rounded-xs px-0.5 text-base data-[state=active]:text-fg after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-accent after:opacity-0 after:shadow-[0_0_8px_0_var(--fui-accent)] after:transition-opacity data-[state=active]:after:opacity-100",
        variant === "segmented" &&
          "h-full rounded-md border border-transparent px-3 pb-px text-base data-[state=active]:border-border data-[state=active]:bg-control data-[state=active]:key-sheen data-[state=active]:text-fg data-[state=active]:shadow-raised",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("rounded-md pt-4 focus-ring", className)}
      {...props}
    />
  );
}
