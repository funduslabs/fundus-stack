import { Plus } from "lucide-react";
import { type FormEvent, type JSX, useState } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Combobox } from "../../components/components/Combobox.tsx";
import { Form } from "../../components/components/Form.tsx";
import { FormProblem } from "../../components/components/FormProblem.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IAssignmentFormProps } from "../interfaces/IAssignmentFormProps.ts";

/**
 * A picker of what can be given and the button that gives it.
 *
 * @param props See {@link IAssignmentFormProps}.
 * @returns The form.
 */
export function AssignmentForm(props: IAssignmentFormProps): JSX.Element {
  const { options, label, placeholder, isBusy, onAdd } = props;
  const t = useUiTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (selected === null) return;
    onAdd(selected);
    setSelected(null);
  }
  return (
    <Form className="flex flex-wrap items-center gap-2" onSubmit={handleSubmit}>
      <Combobox
        className="w-72"
        size="sm"
        options={options}
        value={selected}
        onValueChange={setSelected}
        {...(label !== undefined && { "aria-label": label })}
        {...(placeholder !== undefined && { placeholder })}
      />
      <Button type="submit" size="sm" disabled={isBusy}>
        <Plus /> {t.fixed("assignmentEditor.add")}
      </Button>
      <FormProblem problem={selected === null && t.fixed("assignmentEditor.missing")} />
    </Form>
  );
}
