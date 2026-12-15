import { Tabs as TabsPrimitive } from "radix-ui";
import { type ComponentProps, createContext, type JSX, useContext } from "react";
import type { ITabsListProps } from "../interfaces/ITabsListProps.ts";
import type { ITabsVariant } from "../interfaces/ITabsVariant.ts";
import { cn } from "../services/cn.ts";

const VariantContext = createContext<ITabsVariant>("underline");

/** The `Root` part of Radix, as `Tabs`. */
export function Tabs(props: ComponentProps<typeof TabsPrimitive.Root>): JSX.Element {
  return <TabsPrimitive.Root {...props} />;
}

export function TabsList({ variant = "underline", className, ...props }: ITabsListProps): JSX.Element {
  return (
    <VariantContext.Provider value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        className={cn(
          variant === "underline" && "rule-b flex items-center gap-6",
          variant === "segmented" &&
            "inline-flex h-9 items-center gap-0.5 rounded-lg border border-border bg-surface-sunken p-0.5 shadow-sunken",
          className,
        )}
        {...props}
      />
    </VariantContext.Provider>
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>): JSX.Element {
  const variant = useContext(VariantContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap font-medium text-fg-muted transition-[color,background-color,box-shadow]",
        "hover:text-fg focus-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        variant === "underline" &&
          "relative h-11 rounded-xs px-0.5 text-base data-[state=active]:text-fg after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-accent after:opacity-0 after:transition-opacity data-[state=active]:after:opacity-100",
        variant === "segmented" &&
          "h-full rounded-md border border-transparent px-3 pb-px text-base data-[state=active]:border-border data-[state=active]:bg-control data-[state=active]:text-fg data-[state=active]:shadow-raised",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Content>): JSX.Element {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("rounded-md pt-4 focus-ring", className)}
      {...props}
    />
  );
}
