import type { ReactNode } from "react";

/** Props of {@link SecretDetailLink}. */
export interface ISecretDetailLinkProps {
  /** The reference of the secret, `secret://<folder>/<NAME>`. */
  readonly reference: string;
  /** What the link shows. */
  readonly children: ReactNode;
}
