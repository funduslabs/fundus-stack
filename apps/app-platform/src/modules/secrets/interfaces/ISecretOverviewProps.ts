import type { ISecretDetail } from "./ISecretDetail.ts";

/** Props of `SecretOverview` and `SecretFacts`. */
export interface ISecretOverviewProps {
  /** The secret. */
  readonly detail: ISecretDetail;
  /** When it was read, in milliseconds. */
  readonly retrievedAt: number;
}
