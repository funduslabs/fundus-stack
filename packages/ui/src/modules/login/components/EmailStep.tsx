import type { JSX } from "react";
import type { IEmailStepProps } from "../interfaces/IEmailStepProps.ts";
import { emailCodeMethod } from "../services/emailCodeMethod.ts";
import { ssoMethods } from "../services/ssoMethods.ts";
import { EmailCodeSection } from "./EmailCodeSection.tsx";
import { SsoButton } from "./SsoButton.tsx";

/**
 * The first step: a button per single sign-on method and the email form.
 *
 * @param props See {@link IEmailStepProps}.
 * @returns The sign-in methods of the host.
 */
export function EmailStep(props: IEmailStepProps): JSX.Element {
  const sso = ssoMethods(props.methods);
  const emailCode = emailCodeMethod(props.methods);
  return (
    <>
      {sso.length > 0 && (
        <div className="flex flex-col gap-2">
          {sso.map((method) => (
            <SsoButton key={method.id} {...props} method={method} />
          ))}
        </div>
      )}
      {emailCode && <EmailCodeSection {...props} method={emailCode} hasSso={sso.length > 0} />}
    </>
  );
}
