import type { ComponentProps } from "react";
import type { IFieldProps } from "../interfaces/IFieldProps.ts";

/**
 * The props of a `Field` that go to its element: all but its own.
 *
 * @param props The props of the field.
 * @returns The props of the `div`.
 */
export function fieldElementProps(props: IFieldProps): Omit<ComponentProps<"div">, "children"> {
  const {
    label: _label,
    description: _description,
    isDescriptionFirst: _isDescriptionFirst,
    info: _info,
    problem: _problem,
    isMissing: _isMissing,
    error: _error,
    required: _required,
    disabled: _disabled,
    isLabelHidden: _isLabelHidden,
    orientation: _orientation,
    controlPlacement: _controlPlacement,
    controlId: _controlId,
    className: _className,
    children: _children,
    ...rest
  } = props;
  return rest;
}
