import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import { SecretReference } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IConsumerSecretProps } from "../interfaces/IConsumerSecretProps.ts";

/**
 * The secret a service uses, as the chip that products show. Its source and
 * state are not looked up, so the chip shows only where it is.
 *
 * @param props The reference.
 * @returns The chip; nothing for a text that is no reference.
 */
export function ConsumerSecret({ reference }: IConsumerSecretProps): JSX.Element | null {
  const uri = parseSecretUri(reference);
  return uri === undefined ? null : <SecretReference path={uri.folder} name={uri.name} status="unknown" />;
}
