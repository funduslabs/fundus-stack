import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { type ComponentProps, type JSX, type ReactNode, useId } from "react";
import { cn } from "../services/cn.ts";
import { toggleKeyClasses } from "./Checkbox.tsx";

export type RadioGroupProps = ComponentProps<typeof RadioGroupPrimitive.Root>;

/** A set of mutually exclusive options. Wrap in a `Fieldset` for a visible group label. */
export function RadioGroup({ className, orientation = "vertical", ...props }: RadioGroupProps): JSX.Element {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      orientation={orientation}
      className={cn(orientation === "vertical" ? "flex flex-col gap-3" : "flex flex-wrap gap-5", className)}
      {...props}
    />
  );
}

export interface RadioGroupItemProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Item>,
  "children"
> {
  label: ReactNode;
  description?: ReactNode;
}

export function RadioGroupItem({
  label,
  description,
  className,
  id,
  ...props
}: RadioGroupItemProps): JSX.Element {
  const generatedId = useId();
  const itemId = id ?? generatedId;
  const descriptionId = description ? `${itemId}-description` : undefined;
  return (
    <div data-slot="radio-group-item" className={cn("flex items-start gap-3", className)}>
      <RadioGroupPrimitive.Item
        id={itemId}
        aria-describedby={descriptionId}
        className={cn(
          "peer mt-px grid size-[1.125rem] shrink-0 place-items-center rounded-full",
          toggleKeyClasses,
        )}
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-white shadow-[0_1px_1px_rgb(0_0_0/0.2)]" />
      </RadioGroupPrimitive.Item>
      <div className="flex flex-col gap-0.5 peer-disabled:opacity-50 peer-disabled:[&_label]:cursor-default">
        <label htmlFor={itemId} className="cursor-pointer text-base text-fg select-none">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-sm text-fg-muted">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
