import { Alert, AuthLayout, Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IAuthLoadingProps } from "../interfaces/IAuthLoadingProps.ts";

/**
 * A screen without the console while it loads, or why it could not be loaded.
 *
 * @param props See {@link IAuthLoadingProps}.
 * @returns The screen with a spinner or the error.
 */
export function AuthLoading({ label, error }: IAuthLoadingProps): JSX.Element {
  return (
    <AuthLayout title={label}>
      {error === undefined ? (
        <div className="flex justify-center">
          <Spinner label={label} />
        </div>
      ) : (
        <Alert tone="danger" role="alert">
          {error}
        </Alert>
      )}
    </AuthLayout>
  );
}
