import { Alert, AuthLayout, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IAuthLoadingProps } from "../interfaces/IAuthLoadingProps.ts";

/**
 * A screen without the console while it loads, or why it could not be loaded.
 *
 * @param props See {@link IAuthLoadingProps}.
 * @returns The screen with the placeholders or the error.
 */
export function AuthLoading({ label, error, children }: IAuthLoadingProps): JSX.Element {
  return (
    <AuthLayout title={label}>
      {error === undefined ? (
        <SkeletonGroup label={label}>{children}</SkeletonGroup>
      ) : (
        <Alert tone="danger" role="alert">
          {error}
        </Alert>
      )}
    </AuthLayout>
  );
}
