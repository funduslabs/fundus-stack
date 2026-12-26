import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/**
 * Collapsible sections. `type="single"` (one open) or `type="multiple"`.
 *
 * @param props The props of the Radix `Accordion.Root`, passed on.
 * @returns The list of sections.
 */
export function Accordion({
  className,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Root>): JSX.Element {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  );
}

/**
 * One section of an `Accordion`: its trigger and its content, with a rule below.
 *
 * @param props The props of the Radix `Accordion.Item`, passed on.
 * @returns The section.
 */
export function AccordionItem({
  className,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Item>): JSX.Element {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("rule-b last:border-b-0 last:shadow-none", className)}
      {...props}
    />
  );
}

/**
 * The heading of a section that opens and closes it, with a chevron that turns.
 *
 * @param props The props of the Radix `Accordion.Trigger`, passed on.
 * @returns The trigger, in a heading.
 */
export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Trigger>): JSX.Element {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex flex-1 items-center justify-between gap-4 rounded-md py-4 text-start text-base font-medium text-fg",
          "transition-colors hover:text-fg focus-ring disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-fg-subtle transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

/**
 * The content of a section, which slides open and shut.
 *
 * @param props The props of the Radix `Accordion.Content`; `className` styles the inner box.
 * @returns The content.
 */
export function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Content>): JSX.Element {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-base text-fg-muted data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down"
      {...props}
    >
      <div className={cn("pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
