import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";
import { useFieldControl } from "./Field.tsx";
import type { ClassProp } from "class-variance-authority/types";

/** The recessed box shared by text inputs, selects and comboboxes. */
export const fieldBoxVariants: (
  props?: {
    size?: "sm" | "md" | "lg" | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    "flex w-full min-w-0 items-center rounded-md border border-border bg-field text-fg shadow-sunken",
    "transition-[border-color,box-shadow] duration-100 hover:border-border-strong",
    "focus-within:border-accent focus-within:inset-ring-1 focus-within:inset-ring-accent focus-within:outline-hidden",
    "has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:focus-within:inset-ring-danger",
    "has-disabled:cursor-not-allowed has-disabled:border-border has-disabled:bg-surface-sunken has-disabled:bg-none has-disabled:text-fg-muted has-disabled:hover:border-border",
  ],
  {
    variants: {
      size: {
        sm: "h-8 gap-2 px-2.5 text-sm [&_svg]:size-4",
        md: "h-9 gap-2 px-3 text-base [&_svg]:size-4",
        lg: "h-11 gap-2.5 px-3.5 text-md [&_svg]:size-[1.125rem]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface InputProps
  extends Omit<ComponentProps<"input">, "size">, VariantProps<typeof fieldBoxVariants> {
  /** Icon or text inside the box, before the value (e.g. a search icon). */
  leading?: ReactNode;
  /** Content inside the box, after the value (e.g. a unit, a shortcut or a button). */
  trailing?: ReactNode;
  /** Classes for the `<input>` element itself; `className` styles the outer box. */
  inputClassName?: string;
}

/** Single-line text input. Use inside a `Field` for label and errors. */
export function Input({
  size,
  leading,
  trailing,
  className,
  inputClassName,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps): JSX.Element {
  const { labelId: _labelId, ...control } = useFieldControl({
    id,
    required,
    disabled,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });
  return (
    <div data-slot="input" className={cn(fieldBoxVariants({ size }), className)}>
      {leading && <span className="flex shrink-0 items-center text-fg-subtle">{leading}</span>}
      <input
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed",
          "file:mr-2 file:cursor-pointer file:border-0 file:bg-transparent file:font-medium file:text-fg",
          inputClassName,
        )}
        {...control}
        {...props}
      />
      {trailing && <span className="flex shrink-0 items-center text-fg-muted">{trailing}</span>}
    </div>
  );
}

export interface TextareaProps extends ComponentProps<"textarea"> {
  /** Grow with the content instead of scrolling (CSS `field-sizing`). */
  autoResize?: boolean;
}

/** Multi-line text input. */
export function Textarea({
  autoResize = false,
  className,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps): JSX.Element {
  const { labelId: _labelId, ...control } = useFieldControl({
    id,
    required,
    disabled,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full min-w-0 resize-y rounded-md border border-border bg-field px-3 py-2 text-base text-fg shadow-sunken",
        "transition-[border-color,box-shadow] duration-100 placeholder:text-fg-subtle hover:border-border-strong",
        "focus-visible:border-accent focus-visible:inset-ring-1 focus-visible:inset-ring-accent focus-visible:outline-hidden",
        "aria-invalid:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:inset-ring-danger",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken disabled:bg-none disabled:text-fg-muted disabled:hover:border-border",
        autoResize && "field-sizing-content resize-none",
        className,
      )}
      {...control}
      {...props}
    />
  );
}
