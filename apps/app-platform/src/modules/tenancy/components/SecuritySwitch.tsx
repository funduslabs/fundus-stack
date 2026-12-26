import { Field, Switch } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { ISecuritySwitchProps } from "../interfaces/ISecuritySwitchProps.ts";

/**
 * One on/off setting of the sign-in, its switch at the end of the row.
 *
 * @param props The setting, its value and what takes a change.
 * @returns The field.
 */
export function SecuritySwitch({
  label,
  description,
  error,
  isChecked,
  canEdit,
  onChange,
}: ISecuritySwitchProps): JSX.Element {
  return (
    <Field
      label={label}
      description={description}
      error={error}
      orientation="horizontal"
      controlPlacement="end"
      disabled={!canEdit}
    >
      <Switch checked={isChecked} onCheckedChange={onChange} />
    </Field>
  );
}
