import { SecretControl } from "../../secretControls/components/SecretControl.tsx";
import type { JSX } from "react";
import { useSecretField } from "../hooks/useSecretField.ts";
import type { ISecretFieldControlProps } from "../interfaces/ISecretFieldControlProps.ts";
import { SecretFieldCreate } from "./SecretFieldCreate.tsx";
import { SecretFieldPicker } from "./SecretFieldPicker.tsx";
import { SecretFieldReference } from "./SecretFieldReference.tsx";

/**
 * A `SecretField` that can be changed: the chip and the popover with the
 * picker or the form for a new secret.
 *
 * @param props See {@link ISecretFieldControlProps}.
 * @returns The control.
 */
export function SecretFieldControl(props: ISecretFieldControlProps): JSX.Element {
  const { value, disabled, required, suggestedName } = props;
  const field = useSecretField(props);
  return (
    <SecretControl
      reference={value === null ? null : <SecretFieldReference value={value} />}
      open={field.isOpen}
      onOpenChange={field.handleOpenChange}
      onRemove={field.handleRemove}
      view={field.isCreating ? "form" : "picker"}
      {...(disabled !== undefined && { disabled })}
      {...(required !== undefined && { required })}
    >
      {field.isCreating ? (
        <SecretFieldCreate
          path={field.path}
          suggestedName={suggestedName}
          onCreated={field.handleSelect}
          onCancel={field.handleCancel}
        />
      ) : (
        <SecretFieldPicker
          path={field.path}
          onPathChange={field.handlePathChange}
          value={field.address}
          onSelect={field.handleSelect}
          onCreate={field.handleCreate}
        />
      )}
    </SecretControl>
  );
}
