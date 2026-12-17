import { DescriptionList, PageSection } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserProfileSectionProps } from "../interfaces/IUserProfileSectionProps.ts";
import { useUserProfileItems } from "../hooks/useUserProfileItems.tsx";

/**
 * A user's profile: status, address, language, authenticator app, last
 * sign-in, membership and id.
 *
 * @param props The user's id and attributes.
 * @returns The section.
 */
export function UserProfileSection({ userId, attributes }: IUserProfileSectionProps): JSX.Element {
  const { i18n } = useHost();
  const items = useUserProfileItems(userId, attributes);
  return (
    <PageSection title={i18n.t("user.profile")}>
      <DescriptionList items={items} />
    </PageSection>
  );
}
