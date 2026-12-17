import { Button, Combobox } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type FormEvent, type JSX, useState } from "react";
import type { IAssignmentFormProps } from "../interfaces/IAssignmentFormProps.ts";

/**
 * A picker of what can be given and the button that gives it.
 *
 * @param props The options, whether a change is sent, the texts and the addition.
 * @returns The form.
 */
export function AssignmentForm({ options, isBusy, labels, onAdd }: IAssignmentFormProps): JSX.Element {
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
        aria-label={labels.select}
        className="w-72"
        size="sm"
        options={options}
        value={selected}
        onValueChange={setSelected}
        placeholder={labels.placeholder}
        searchPlaceholder={labels.search}
        emptyText={labels.noResults}
      />
      <Button type="submit" size="sm" disabled={selected === null || isBusy}>
        <Plus /> {labels.add}
      </Button>
    </form>
  );
}
