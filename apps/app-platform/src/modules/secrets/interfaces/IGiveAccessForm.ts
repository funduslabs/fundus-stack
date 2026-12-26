import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { FormEvent } from "react";
import type { ISecretRight } from "./ISecretRight.ts";

/** The state of the form that gives a right. */
export interface IGiveAccessForm {
  /** The chosen right. */
  readonly right: ISecretRight;
  /** Chooses another right. */
  readonly setRight: (right: ISecretRight) => void;
  /** The kinds of principals that can have the right. */
  readonly types: readonly IPrincipalReference["type"][];
  /** The chosen principals, by `principalKey`. */
  readonly selected: ReadonlyMap<string, IPrincipalReference>;
  /** Takes the principals chosen after every change. */
  readonly setSelected: (selected: Map<string, IPrincipalReference>) => void;
  /** Those who were given the right on this folder already, by `principalKey`. */
  readonly excluded: ReadonlySet<string>;
  /** Whether a team is among the chosen. */
  readonly hasTeams: boolean;
  /** Whether the right of the teams reaches their subteams. */
  readonly isIncludingSubteams: boolean;
  /** Changes whether it does. */
  readonly setIsIncludingSubteams: (isIncluding: boolean) => void;
  /** Whether the right is being given. */
  readonly isPending: boolean;
  /** Why the platform refused it. */
  readonly error: Error | null;
  /** Gives the right. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
