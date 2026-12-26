import { Tabs as TabsPrimitive } from "radix-ui";
import { type ComponentProps, createContext, type JSX, useContext } from "react";
import type { ITabsListProps } from "../interfaces/ITabsListProps.ts";
import type { ITabsVariant } from "../interfaces/ITabsVariant.ts";
import { cn } from "../services/cn.ts";

const VariantContext = createContext<ITabsVariant>("underline");

/**
 * Holds which tab is active; renders the Radix `Tabs.Root`.
 *
 * @param props The props of the Radix `Tabs.Root`, passed on.
 * @returns The root of the tabs.
 */
export function Tabs(props: ComponentProps<typeof TabsPrimitive.Root>): JSX.Element {
  return <TabsPrimitive.Root {...props} />;
}

/**
 * The row of tabs; its `variant` sets the look of every `TabsTrigger` inside.
 * Tabs that do not fit beside each other go onto a further row.
 *
 * @param props See {@link ITabsListProps}.
 * @returns The list.
 */
export function TabsList({ variant = "underline", className, ...props }: ITabsListProps): JSX.Element {
  return (
    <VariantContext.Provider value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        className={cn(
          variant === "underline" && "rule-b flex flex-wrap items-center gap-x-6",
          variant === "segmented" &&
            "inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-border bg-surface-sunken p-0.5 shadow-sunken",
          className,
        )}
        {...props}
      />
    </VariantContext.Provider>
  );
}

/**
 * One tab, which shows its panel when chosen.
 *
 * @param props The props of the Radix `Tabs.Trigger`, passed on.
 * @returns The tab.
 */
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
          "h-7.5 rounded-md border border-transparent px-3 pb-px text-base data-[state=active]:border-border data-[state=active]:bg-control data-[state=active]:text-fg data-[state=active]:shadow-raised",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The panel of one tab, shown while the tab is active.
 *
 * @param props The props of the Radix `Tabs.Content`, passed on.
 * @returns The panel.
 */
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
