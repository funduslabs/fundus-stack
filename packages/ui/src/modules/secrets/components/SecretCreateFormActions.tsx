import type { JSX } from "react";
import { Alert } from "../../../components/Alert.tsx";
import { Button } from "../../../components/Button.tsx";
import { useUiTranslation } from "../../../hooks/useUiTranslation.ts";
import type { ISecretCreateFormActionsProps } from "../interfaces/ISecretCreateFormActionsProps.ts";

/**
 * The end of a `SecretCreateForm`: the error of the product, if any, then
 * "Cancel", when the product offers it, and "Create secret".
 *
 * @param props See {@link ISecretCreateFormActionsProps}.
 * @returns The error and the buttons, on the right.
 */
export function SecretCreateFormActions({
  isSubmitting,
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
            {t("secretCreateForm.cancel")}
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {t("secretCreateForm.submit")}
        </Button>
      </div>
    </>
  );
}
