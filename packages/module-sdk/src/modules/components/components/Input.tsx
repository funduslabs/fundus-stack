import { Search } from "lucide-react";
import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { IInputProps } from "../interfaces/IInputProps.ts";
import { cn } from "../services/cn.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";

/**
 * Single-line text input; with `type="search"` it has the search icon. Use inside a `Field` for label and errors.
 *
 * @param props See {@link IInputProps}; inside a `Field`, id, description and state come from the field.
 * @returns The box with the input and its leading and trailing content.
 */
export function Input({
  size,
  type,
  leading = type === "search" ? <Search aria-hidden="true" /> : undefined,
  trailing,
  className,
  inputClassName,
  id,
  required,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: IInputProps): JSX.Element {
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
        type={type}
        {...control}
        {...props}
      />
      {trailing && <span className="flex shrink-0 items-center text-fg-muted">{trailing}</span>}
    </div>
  );
}
