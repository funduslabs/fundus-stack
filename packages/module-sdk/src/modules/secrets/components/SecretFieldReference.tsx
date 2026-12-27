import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import { SecretReference } from "../../secretControls/components/SecretReference.tsx";
import type { JSX } from "react";
import { useSecretLookup } from "../hooks/useSecretLookup.ts";
import type { ISecretFieldReferenceProps } from "../interfaces/ISecretFieldReferenceProps.ts";
import { SecretDetailLink } from "./SecretDetailLink.tsx";

/**
 * A reference as a chip with its source and status, which links to the
 * secret when the user may list it.
 *
 * @param props See {@link ISecretFieldReferenceProps}.
 * @returns The chip; a text that is no reference shows as it is, as missing.
 */
export function SecretFieldReference({ value }: ISecretFieldReferenceProps): JSX.Element {
  const { status, ...source } = useSecretLookup(value);
  const uri = parseSecretUri(value) ?? { folder: "/", name: value };
  const chip = <SecretReference path={uri.folder} name={uri.name} status={status} {...source} />;
  return status === "ok" ? <SecretDetailLink reference={value}>{chip}</SecretDetailLink> : chip;
}
