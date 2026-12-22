import type { ReactNode } from "react";

/** Props of `SecretShell`. */
export interface ISecretShellProps {
  /** The path of the folder the secret is in. */
  readonly path: string;
  /** The heading. */
  readonly title: ReactNode;
  /** The actions next to the heading. */
  readonly actions?: ReactNode;
  /** Whether the secret is being read. */
  readonly isBusy?: boolean;
  /** The content. */
  readonly children: ReactNode;
}
