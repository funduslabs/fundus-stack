import { Badge, SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IInvitationTagsProps } from "../interfaces/IInvitationTagsProps.ts";

/**
 * The names of the roles or teams of an invitation as tags. One that was
 * deleted meanwhile is left out: the person will not get it either.
 *
 * @param props What the invitation links to and the names.
 * @returns The tags, or a dash for none.
 */
export function InvitationTags({ linkage = [], items, isLoading }: IInvitationTagsProps): JSX.Element {
  const linked = items.filter(({ id }) => linkage.some((entry) => entry.id === id));
  if (isLoading && linked.length < linkage.length) return <SkeletonValue shape="badges" />;
  if (linked.length === 0) return <span className="text-fg-muted">{"–"}</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {linked.map(({ id, name }) => (
        <li key={id} className="flex">
          <Badge>{name ?? id}</Badge>
        </li>
      ))}
    </ul>
  );
}
