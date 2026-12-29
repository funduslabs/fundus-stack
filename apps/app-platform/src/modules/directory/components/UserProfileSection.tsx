import { DescriptionList, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IUserProfileSectionProps } from "../interfaces/IUserProfileSectionProps.ts";
import { useUserProfileItems } from "../hooks/useUserProfileItems.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A user's profile: status, address, language, authenticator app, last
 * sign-in, membership and id.
 *
 * @param props The user's id and attributes.
 * @returns The section.
 */
export function UserProfileSection({ userId, attributes }: IUserProfileSectionProps): JSX.Element {
  const t = useDirectoryText();
  const items = useUserProfileItems(userId, attributes);
  return (
    <PageSection title={t.fixed("userProfile")}>
      <DescriptionList items={items} />
    </PageSection>
  );
}
