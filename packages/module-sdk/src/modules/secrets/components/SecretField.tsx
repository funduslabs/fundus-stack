import type { JSX } from "react";
import type { ISecretFieldProps } from "../interfaces/ISecretFieldProps.ts";
import { SecretFieldControl } from "./SecretFieldControl.tsx";
import { SecretFieldReference } from "./SecretFieldReference.tsx";

/**
 * The field for a reference to a secret of the platform, wherever a product
 * needs one. It shows the secret as a chip with its source and status, and
 * never its value. With `onChange` the user chooses another secret that they
 * may use, or creates one in a folder they may write to:
 *
 * ```tsx
 * <Field label="GitHub token" required>
 *   <SecretField value={token} onChange={setToken} suggestedName="GITHUB_TOKEN" defaultFolder="/mcp" />
 * </Field>
 * ```
 *
 * It reads the secrets with the platform's `fetch`, so it needs the platform
 * object and a `QueryClientProvider`, which the host gives every page.
 *
 * @param props See {@link ISecretFieldProps}.
 * @returns The chip, with the buttons to change it; nothing for an empty field without `onChange`.
 */
export function SecretField(props: ISecretFieldProps): JSX.Element | null {
  const { value, onChange } = props;
  if (onChange !== undefined) return <SecretFieldControl {...props} onChange={onChange} />;
  return value === null ? null : <SecretFieldReference value={value} />;
}
