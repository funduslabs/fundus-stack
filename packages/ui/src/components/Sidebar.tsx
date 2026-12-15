import { ChevronRight } from "lucide-react";
import { Collapsible, Slot } from "radix-ui";
import {
  type ComponentProps,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";

/** Items inside a `SidebarGroup` render as list items; elsewhere (e.g. the footer) they do not. */
const InListContext = createContext(false);

/** Navigation column of an `AppShell`: header, scrolling content, footer. Set in the display face; its text cannot be selected. */
export function Sidebar({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="sidebar"
      className={cn(
        "flex h-full w-full min-w-0 flex-col gap-3 py-3 font-display text-base text-fg select-none",
        className,
      )}
      {...props}
    />
  );
}

/** Top of the sidebar, e.g. the product or workspace switcher. */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div data-slot="sidebar-header" className={cn("flex items-center gap-1 px-3", className)} {...props} />
  );
}

export interface SidebarContentProps extends ComponentProps<"nav"> {
  /** Accessible name of the navigation landmark; "Main" in the page's language by default. */
  "aria-label"?: string;
}

export function SidebarContent({
  "aria-label": ariaLabel,
  className,
  ...props
}: SidebarContentProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={ariaLabel ?? t("sidebar.label")}
      className={cn("flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-1", className)}
      {...props}
    />
  );
}

export interface SidebarStackProps {
  /** How deep the content is, e.g. 0 for the main pages and 1 for a settings area opened from them. */
  level: number;
  children: ReactNode;
}

/** The level on top slides: the new one on a push, the old one on a pop. */
const stackAnimations = {
  push: { in: "z-1 animate-stack-push-in", out: "animate-stack-push-out" },
  pop: { in: "animate-stack-pop-in", out: "z-1 animate-stack-pop-out" },
} as const;

/**
 * The content of a `SidebarContent` as a navigation stack: when `level`
 * grows, the new content slides in from the right over the old one, which
 * moves a little to the left; when it shrinks, the other way round. Reduced
 * motion swaps the content at once.
 */
export function SidebarStack({ level, children }: SidebarStackProps): JSX.Element {
  const [leaving, setLeaving] = useState<{ level: number; content: ReactNode; direction: "push" | "pop" }>();
  const shown = useRef({ level, children });
  // Before the browser paints the new level: the old one, as last shown, slides out.
  useLayoutEffect(() => {
    const previous = shown.current;
    if (previous.level === level) return;
    setLeaving({
      level: previous.level,
      content: previous.children,
      direction: level > previous.level ? "push" : "pop",
    });
  }, [level]);
  // After the one above, so it still sees the content of the level before.
  useLayoutEffect(() => {
    shown.current = { level, children };
  });
  // Opaque, so the level on top covers the one below while they slide.
  const layer = "flex flex-col gap-6 surface-chassis [grid-area:1/1]";
  return (
    <div data-slot="sidebar-stack" className="grid overflow-x-clip">
      {leaving && (
        <div
          key={`leaving-${leaving.level}`}
          aria-hidden="true"
          inert
          className={cn(layer, "pointer-events-none", stackAnimations[leaving.direction].out)}
        >
          {leaving.content}
        </div>
      )}
      <div
        key={level}
        className={cn(layer, leaving && stackAnimations[leaving.direction].in)}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setLeaving(undefined);
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Bottom of the sidebar, e.g. the user menu or help links. */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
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
}: SidebarGroupProps): JSX.Element {
  const labelId = useId();
  const labelledBy = label ? labelId : undefined;
  const list = (
    <InListContext.Provider value={true}>
      <ul aria-labelledby={labelledBy} className="flex flex-col gap-0.5">
        {children}
      </ul>
    </InListContext.Provider>
  );
  const labelClasses = "flex h-7 min-w-0 flex-1 items-center gap-1.5 px-3 text-sm font-medium text-fg-muted";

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
}: SidebarItemProps): JSX.Element {
  const inList = useContext(InListContext);
  const Wrapper = inList ? "li" : "div";
  const classes = cn(
    "relative flex h-9 w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg border border-transparent px-3 text-start text-base font-medium text-fg-muted",
    "transition-[background-color,color,box-shadow,scale] duration-100 hover:bg-hover hover:text-fg active:scale-[0.99] active:bg-active focus-ring-inset",
    // The current page is a key on the chassis: lighter fill, strong border, full-strength text and icon,
    // and a bar in the accent along its left edge, clipped to the rounded corners.
    "aria-[current=page]:border-border-strong aria-[current=page]:bg-surface aria-[current=page]:text-fg",
    "aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-0 aria-[current=page]:before:left-0 aria-[current=page]:before:w-[3px] aria-[current=page]:before:bg-accent",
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
