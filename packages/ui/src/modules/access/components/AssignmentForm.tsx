import { Plus } from "lucide-react";
import { type FormEvent, type JSX, useState } from "react";
import { Button } from "../../../components/Button.tsx";
import { Combobox } from "../../../components/Combobox.tsx";
import { useUiTranslation } from "../../../hooks/useUiTranslation.ts";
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
    <form className="flex flex-wrap items-center gap-2" onSubmit={handleSubmit}>
      <Combobox
        className="w-72"
        size="sm"
        options={options}
        value={selected}
        onValueChange={setSelected}
        {...(label !== undefined && { "aria-label": label })}
        {...(placeholder !== undefined && { placeholder })}
      />
      <Button type="submit" size="sm" disabled={selected === null || isBusy}>
        <Plus /> {t("assignmentEditor.add")}
      </Button>
    </form>
  );
}
