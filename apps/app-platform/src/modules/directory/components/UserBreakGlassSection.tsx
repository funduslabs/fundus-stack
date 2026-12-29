import { Field, PageSection, Switch } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IUserBreakGlassSectionProps } from "../interfaces/IUserBreakGlassSectionProps.ts";
import { useSetBreakGlass } from "../hooks/useSetBreakGlass.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Whether the user is a break-glass account, who may sign in with an email
 * code while single sign-on is enforced. Admins switch it against the
 * version shown, also for a user a connector maintains.
 *
 * @param props The user as read, its name and whether the viewer may change it.
 * @returns The section.
 */
export function UserBreakGlassSection({
  userId,
  document,
  name,
  canManage,
}: IUserBreakGlassSectionProps): JSX.Element {
  const t = useDirectoryText();
  const setBreakGlass = useSetBreakGlass(userId, name);
  function handleChange(isChecked: boolean): void {
    setBreakGlass.mutate({ isBreakGlass: isChecked, etag: document.etag });
  }
  return (
    <PageSection title={t.fixed("userBreakGlassTitle")}>
      <Field
        label={t.fixed("userBreakGlassLabel")}
        description={t.fixed("userBreakGlassDescription")}
        orientation="horizontal"
        controlPlacement="end"
        disabled={!canManage || setBreakGlass.isPending}
      >
        <Switch checked={document.data.attributes.isBreakGlass === true} onCheckedChange={handleChange} />
      </Field>
    </PageSection>
  );
}
