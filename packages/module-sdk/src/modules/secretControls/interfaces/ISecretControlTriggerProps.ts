import type { Ref } from "react";
import type { IFieldControlProps } from "../../components/interfaces/IFieldControlProps.ts";

/** Props of {@link SecretControlTrigger}. */
export interface ISecretControlTriggerProps {
  /** The button, to give it the focus. */
  readonly ref: Ref<HTMLButtonElement>;
  /** What the surrounding `Field` hands to its control, as `useFieldControl` returns it. */
  readonly field: IFieldControlProps & { readonly labelId?: string };
  /** A secret is chosen, so the button changes it. */
  readonly hasReference: boolean;
}
