import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import type { IWriteRefusalProps } from "../interfaces/IWriteRefusalProps.ts";

/**
 * Why the API refused a change, in the page's language.
 *
 * @param props The title, the refusal or none, and the alert's classes.
 * @returns The alert, or nothing.
 */
export function WriteRefusal({ title, error, className }: IWriteRefusalProps): JSX.Element | null {
  const { i18n } = useHost();
  if (error === null) return null;
  return (
    <Alert tone="danger" role="alert" title={title} {...(className === undefined ? {} : { className })}>
      {describeWriteError(i18n, error)}
    </Alert>
  );
}
