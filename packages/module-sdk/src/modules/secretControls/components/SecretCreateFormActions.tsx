import type { JSX } from "react";
import { Alert } from "../../components/components/Alert.tsx";
import { Button } from "../../components/components/Button.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretCreateFormActionsProps } from "../interfaces/ISecretCreateFormActionsProps.ts";

/**
 * The end of a `SecretCreateForm` or `SecretReplaceForm`: the error of the product, if any, then
 * "Cancel", when the product offers it, and the button that sends it.
 *
 * @param props See {@link ISecretCreateFormActionsProps}.
 * @returns The error and the buttons, on the right.
 */
export function SecretCreateFormActions({
  isSubmitting,
  submitLabel,
  error,
  onCancel,
}: ISecretCreateFormActionsProps): JSX.Element {
  const t = useUiTranslation();
  function handleCancel(): void {
    onCancel?.();
  }
  return (
    <>
      {error !== undefined && (
        <Alert tone="danger" role="alert">
          {error}
        </Alert>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" onClick={handleCancel} disabled={isSubmitting}>
            {t.fixed("secretCreateForm.cancel")}
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </>
  );
}
