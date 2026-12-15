import { useId } from "react";
import type { IFieldContextValue } from "../interfaces/IFieldContextValue.ts";
import type { IFieldProps } from "../interfaces/IFieldProps.ts";

/**
 * The ids and state a `Field` hands to its form control.
 *
 * @param props The props of the field.
 * @returns The value of the `FieldContext`.
 */
export function useFieldContextValue(props: IFieldProps): IFieldContextValue {
  const baseId = useId();
  return {
    controlId: props.controlId ?? `${baseId}-control`,
    labelId: `${baseId}-label`,
    descriptionId: props.description ? `${baseId}-description` : undefined,
    errorId: props.error ? `${baseId}-error` : undefined,
    isInvalid: Boolean(props.error),
    isRequired: props.required ?? false,
    isDisabled: props.disabled ?? false,
  };
}
