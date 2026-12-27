import type { ComponentProps } from "react";
import type { ISecretStatus } from "./ISecretStatus.ts";

/** Props of {@link SecretReference}. */
export interface ISecretReferenceProps extends Omit<ComponentProps<"span">, "children"> {
  /** The path of the secret's folder, e.g. `/payments/db`; `/` for the root. */
  readonly path: string;
  /** The name of the secret, e.g. `DATABASE_PASSWORD`. */
  readonly name: string;
  /** The display name of the secret source that backs the folder; the internal store when omitted. */
  readonly sourceLabel?: string;
  /** What the reference resolves to; `ok` by default. */
  readonly status?: ISecretStatus;
}
