import { Alert, AuthLayout } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useAcceptInvitation } from "../hooks/useAcceptInvitation.ts";
import { useAuthText } from "../hooks/useAuthText.ts";
import { usePrivacyNoticeUrls } from "../hooks/usePrivacyNoticeUrls.ts";
import type { IAcceptInvitationFormProps } from "../interfaces/IAcceptInvitationFormProps.ts";
import { invitationErrorOf } from "../services/invitationErrorOf.ts";
import { AcceptInvitationButton } from "./AcceptInvitationButton.tsx";
import { DisplayNameField } from "./DisplayNameField.tsx";
import { PrivacyNoticeLink } from "./PrivacyNoticeLink.tsx";

/**
 * The name others see, and the button that accepts the invitation with
 * it; an invalid invitation is not told apart from an expired or used one.
 *
 * @param props See {@link IAcceptInvitationFormProps}.
 * @returns The form.
 */
export function AcceptInvitationForm(props: IAcceptInvitationFormProps): JSX.Element {
  const { i18n, api, retryAfter, token, onComplete, onSignIn } = props;
  const t = useAuthText(i18n.language);
  const noticeUrls = usePrivacyNoticeUrls(api);
  const [displayName, setDisplayName] = useState("");
  const name = displayName.trim();
  const acceptance = useAcceptInvitation({ api, retryAfter, onComplete, onSignIn });
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!acceptance.isPending && !acceptance.isBlocked && name !== "") acceptance.accept(token, name);
  }
  return (
    <AuthLayout
      data-page="accept-invitation"
      title={t.fixed("invitationTitle")}
      description={t.fixed("invitationDescription")}
      footer={noticeUrls && <PrivacyNoticeLink language={i18n.language} urls={noticeUrls} />}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {acceptance.failure !== undefined && (
          <Alert tone="danger" role="alert">
            {t.fixed(invitationErrorOf(acceptance.failure))}
          </Alert>
        )}
        <DisplayNameField
          language={i18n.language}
          value={displayName}
          disabled={acceptance.isPending}
          onChange={setDisplayName}
        />
        <AcceptInvitationButton
          language={i18n.language}
          disabled={name === "" || acceptance.isBlocked}
          isPending={acceptance.isPending}
        />
      </form>
    </AuthLayout>
  );
}
