import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { JSX } from "react";
import type { ISecretPageProps } from "../interfaces/ISecretPageProps.ts";
import { MissingSecret } from "./MissingSecret.tsx";
import { SecretDetail } from "./SecretDetail.tsx";

/**
 * The page of the secret that the address names by its reference.
 *
 * @param props The reference.
 * @returns The page; for a text that is no reference, that there is no such secret.
 */
export function SecretPage({ reference }: ISecretPageProps): JSX.Element {
  const uri = parseSecretUri(reference);
  return uri === undefined ? <MissingSecret /> : <SecretDetail uri={uri} />;
}
