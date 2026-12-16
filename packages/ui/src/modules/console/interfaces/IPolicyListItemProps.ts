import type { IPolicy } from "./IPolicy.ts";

/** Props of {@link PolicyListItem}. */
export interface IPolicyListItemProps {
  /** The policy. */
  readonly policy: IPolicy;
  /** Whether the policy is the selected one. */
  readonly isSelected: boolean;
  /** Selects the policy with the ID `policyId`. */
  readonly onSelect: (policyId: string) => void;
}
