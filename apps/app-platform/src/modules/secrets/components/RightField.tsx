import {
  Field,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { SECRET_RIGHTS } from "../constants/SECRET_RIGHTS.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IRightFieldProps } from "../interfaces/IRightFieldProps.ts";

/**
 * Chooses a right on a folder and says what it allows.
 *
 * @param props The right and what takes another one.
 * @returns The field.
 */
export function RightField({ value, onChange }: IRightFieldProps): JSX.Element {
  const t = useSecretsText();
  function handleValueChange(next: string): void {
    const right = SECRET_RIGHTS.find((candidate) => candidate === next);
    if (right !== undefined) onChange(right);
  }
  return (
    <Field label={t.fixed("accessRight")} description={t.fixed(`right_${value}_description`)}>
      <Select value={value} onValueChange={handleValueChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SECRET_RIGHTS.map((right) => (
            <SelectItem key={right} value={right}>
              {t.fixed(`right_${right}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
