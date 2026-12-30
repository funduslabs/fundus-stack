import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IServiceAccountAccessRefusal } from "./IServiceAccountAccessRefusal.ts";

/** A service account that was created. */
export interface ICreatedServiceAccount {
  /** The account. */
  readonly account: IServiceAccount;
  /** What it did not get of the roles and permissions picked, although it was created. */
  readonly refusals: readonly IServiceAccountAccessRefusal[];
}
