import { useContext } from "react";
import type { IFieldControlProps } from "../interfaces/IFieldControlProps.ts";
import { FieldContext } from "../providers/FieldContext.ts";

/**
 * Lets a form control pick up id, description, error and state from the surrounding `Field`. Explicit props
 * always win.
 *
 * @param props The control's own props, which win over those of the field.
 * @returns The props to set on the control, and the id of the field's label when there is a field.
 */
export function useFieldControl(props: IFieldControlProps): IFieldControlProps & { labelId?: string } {
  const field = useContext(FieldContext);
  if (!field) return props;
  const describedBy =
    [props["aria-describedby"], field.descriptionId, field.errorId].filter(Boolean).join(" ") || undefined;
  return {
    id: props.id ?? field.controlId,
    labelId: field.labelId,
    "aria-describedby": describedBy,
    "aria-labelledby": props["aria-labelledby"],
    "aria-invalid": props["aria-invalid"] ?? (field.isInvalid || undefined),
    required: props.required ?? (field.isRequired || undefined),
    disabled: props.disabled ?? (field.isDisabled || undefined),
  };
}
