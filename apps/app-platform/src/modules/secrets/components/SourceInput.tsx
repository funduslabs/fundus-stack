import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import type { ISourceInputProps } from "../interfaces/ISourceInputProps.ts";

/**
 * One text of a secret source.
 *
 * @param props The state of the form, the field and its texts.
 * @returns The field.
 */
export function SourceInput(props: ISourceInputProps): JSX.Element {
  const { form, field, label, description, required = false, disabled = false } = props;
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    form.change({ [field]: event.target.value });
  }
  return (
    <Field
      label={label}
      description={description}
      problem={form.problems[field]}
      error={form.errors[field]}
      required={required}
      disabled={disabled}
    >
      <Input
        type={field === "configurationUrl" ? "url" : "text"}
        autoComplete="off"
        spellCheck={false}
        value={form.draft[field]}
        onChange={handleChange}
      />
    </Field>
  );
}
