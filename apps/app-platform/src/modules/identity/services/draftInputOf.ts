import type { IDraftInput } from "../interfaces/IDraftInput.ts";
import type { IIdentityProviderFieldsProps } from "../interfaces/IIdentityProviderFieldsProps.ts";
import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";

/**
 * Binds an input to one field of the provider's draft.
 *
 * @param props The draft and what takes its change.
 * @param field The field.
 * @returns The input's `value` and `onChange`.
 */
export function draftInputOf(
  props: Pick<IIdentityProviderFieldsProps, "draft" | "onChange">,
  field: keyof IIdentityProviderDraft,
): IDraftInput {
  return {
    value: props.draft[field],
    onChange: (event) => props.onChange({ ...props.draft, [field]: event.target.value }),
  };
}
