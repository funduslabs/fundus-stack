import type { IComboboxOption } from "../../components/interfaces/IComboboxOption.ts";

/** Props of {@link AssignmentForm}. */
export interface IAssignmentFormProps {
  /** What can be added. */
  readonly options: readonly IComboboxOption[];
  /** Accessible name of the picker. */
  readonly label: string | undefined;
  /** The placeholder of the picker. */
  readonly placeholder: string | undefined;
  /** While a change is sent; the button waits. */
  readonly isBusy: boolean;
  /** Gives the option of a value. */
  readonly onAdd: (value: string) => void;
}
