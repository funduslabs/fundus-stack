import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { type JSX, useId } from "react";
import type { IRadioGroupItemProps } from "../interfaces/IRadioGroupItemProps.ts";
import type { IRadioGroupProps } from "../interfaces/IRadioGroupProps.ts";
import { cn } from "../services/cn.ts";
import { TOGGLE_KEY_CLASSES } from "../constants/TOGGLE_KEY_CLASSES.ts";

/**
 * A set of mutually exclusive options. Wrap in a `Fieldset` for a visible group label.
 *
 * @param props See {@link IRadioGroupProps}; vertical by default.
 * @returns The group.
 */
export function RadioGroup({ className, orientation = "vertical", ...props }: IRadioGroupProps): JSX.Element {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      orientation={orientation}
      className={cn(orientation === "vertical" ? "flex flex-col gap-3" : "flex flex-wrap gap-5", className)}
      {...props}
    />
  );
}

/**
 * One option of a `RadioGroup`: a radio button with a label and, optionally, a description.
 *
 * @param props See {@link IRadioGroupItemProps}.
 * @returns The radio button and its texts.
 */
export function RadioGroupItem({
  label,
  description,
  className,
  id,
  ...props
}: IRadioGroupItemProps): JSX.Element {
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
          TOGGLE_KEY_CLASSES,
        )}
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-white shadow-[0_1px_1px_rgb(0_0_0/0.2)]" />
      </RadioGroupPrimitive.Item>
      {/* Only the label dims: the description often says why the option is off, so it stays readable. */}
      <div className="flex flex-col gap-0.5 peer-disabled:[&_label]:cursor-default peer-disabled:[&_label]:opacity-50">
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
