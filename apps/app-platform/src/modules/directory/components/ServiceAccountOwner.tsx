import { useUser } from "@fundusstack/platform-sdk/react";
import { SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IServiceAccountOwnerProps } from "../interfaces/IServiceAccountOwnerProps.ts";
import { OwnerLink } from "./OwnerLink.tsx";

/**
 * The owner in the overview of a service account, with the id for a name the viewer may not read.
 *
 * @param props The id of the owner.
 * @returns The link to the owner, or its placeholder while the name is read.
 */
export function ServiceAccountOwner({ ownerId }: IServiceAccountOwnerProps): JSX.Element {
  const owner = useUser(ownerId);
  if (owner.isPending) return <SkeletonValue shape="icon-with-text" />;
  return <OwnerLink ownerId={ownerId} name={owner.data?.displayName ?? ownerId} />;
}
