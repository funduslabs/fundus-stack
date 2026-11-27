import { ChevronRight } from "lucide-react";
import { Collapsible, Slot } from "radix-ui";
import { type ComponentProps, createContext, type ReactNode, useContext, useId } from "react";
import { cn } from "../lib/cn.ts";

/** Items inside a `SidebarGroup` render as list items; elsewhere (e.g. the footer) they do not. */
const InListContext = createContext(false);

/** Navigation column of an `AppShell`: header, scrolling content, footer. Set in the display face. */
export function Sidebar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar"
      className={cn(
        "flex h-full w-full min-w-0 flex-col gap-3 py-3 font-display text-base text-fg",
        className,
      )}
      {...props}
    />
  );
}

/** Top of the sidebar, e.g. the product or workspace switcher. */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="sidebar-header" className={cn("flex items-center gap-1 px-3", className)} {...props} />
  );
}

export interface SidebarContentProps extends ComponentProps<"nav"> {
  /** Accessible name of the navigation landmark. */
  "aria-label"?: string;
}

export function SidebarContent({
  "aria-label": ariaLabel = "Main",
  className,
  ...props
}: SidebarContentProps) {
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={ariaLabel}
      className={cn("flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-1", className)}
      {...props}
    />
  );
}

/** Bottom of the sidebar, e.g. the user menu or help links. */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="sidebar-footer" className={cn("flex flex-col gap-0.5 px-3", className)} {...props} />
  );
}

export interface SidebarGroupProps extends Omit<ComponentProps<"div">, "title"> {
  /** Group heading. Omit for an unlabelled first group. */
  label?: ReactNode;
  /** Lets the user fold the group away by clicking its label. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  /** Small actions next to the label, e.g. an "add" icon button. */
  actions?: ReactNode;
}

export function SidebarGroup({
  label,
  collapsible = false,
  defaultOpen = true,
  actions,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const labelId = useId();
  const labelledBy = label ? labelId : undefined;
  const list = (
    <InListContext.Provider value={true}>
      <ul aria-labelledby={labelledBy} className="flex flex-col gap-0.5">
        {children}
      </ul>
    </InListContext.Provider>
  );
  const labelClasses = "label-caps flex h-8 min-w-0 flex-1 items-center gap-1.5 px-3";

  if (collapsible && label) {
    return (
      <Collapsible.Root defaultOpen={defaultOpen} asChild>
        <div data-slot="sidebar-group" className={cn("flex flex-col gap-1", className)} {...props}>
          <div className="group/label flex items-center">
            <Collapsible.Trigger
              id={labelId}
              className={cn(labelClasses, "group rounded-md text-start hover:text-fg focus-ring-inset")}
            >
              {label}
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 transition-transform duration-150 group-data-[state=open]:rotate-90"
              />
            </Collapsible.Trigger>
            {actions}
          </div>
          <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down">
            {list}
          </Collapsible.Content>
        </div>
      </Collapsible.Root>
    );
  }

  return (
    <div data-slot="sidebar-group" className={cn("flex flex-col gap-1", className)} {...props}>
      {label && (
        <div className="flex items-center">
          <div id={labelId} className={labelClasses}>
            {label}
          </div>
          {actions}
        </div>
      )}
      {list}
    </div>
  );
}

export interface SidebarItemProps extends ComponentProps<"a"> {
  icon?: ReactNode;
  /** Marks the current page (`aria-current="page"`). */
  active?: boolean;
  /** Count or badge on the right, e.g. unread items. */
  count?: ReactNode;
  /** Render your router's link component as the item. */
  asChild?: boolean;
}

/** One navigation entry. Renders a link with `href`, a button without. */
export function SidebarItem({
  icon,
  active = false,
  count,
  asChild = false,
  className,
  children,
  href,
  ...props
}: SidebarItemProps) {
  const inList = useContext(InListContext);
  const Wrapper = inList ? "li" : "div";
  const classes = cn(
    "flex h-9 w-full min-w-0 items-center gap-3 rounded-lg border border-transparent px-3 text-start text-base font-medium text-fg-muted",
    "transition-[background-color,color,box-shadow] duration-100 hover:bg-hover hover:text-fg focus-ring-inset",
    "aria-[current=page]:border-border aria-[current=page]:bg-selected aria-[current=page]:text-fg aria-[current=page]:shadow-selected",
    "[&_svg]:size-[1.125rem] [&_svg]:shrink-0 [&_svg]:text-fg-muted aria-[current=page]:[&_svg]:text-fg",
    className,
  );
  const shared = { "data-slot": "sidebar-item", "aria-current": active ? ("page" as const) : undefined };
  const trailing = count !== undefined && (
    <span className="ml-auto shrink-0 text-sm font-normal text-fg-muted tabular-nums">{count}</span>
  );

  if (asChild) {
    return (
      <Wrapper>
        <Slot.Root className={classes} {...shared} {...props}>
          {icon}
          <Slot.Slottable>{children}</Slot.Slottable>
          {trailing}
        </Slot.Root>
      </Wrapper>
    );
  }

  const content = (
    <>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
    </>
  );
  return (
    <Wrapper>
      {href === undefined ? (
        <button type="button" className={classes} {...shared} {...(props as ComponentProps<"button">)}>
          {content}
        </button>
      ) : (
        <a href={href} className={classes} {...shared} {...props}>
          {content}
        </a>
      )}
    </Wrapper>
  );
}
