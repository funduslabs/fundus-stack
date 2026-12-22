import type { JSX } from "react";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import { useFormatTime } from "../hooks/useFormatTime.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretChangeProps } from "../interfaces/ISecretChangeProps.ts";
import { principalOf } from "../services/principalOf.ts";
import { ConsumerName } from "./ConsumerName.tsx";

/**
 * When a secret last changed and by whom: a person, or a service, which is
 * named like those that use it. A source does not say who, and somebody who
 * was erased is not named.
 *
 * @param props The secret.
 * @returns The time and the link.
 */
export function SecretChange({ secret }: ISecretChangeProps): JSX.Element {
  const t = useSecretsText();
  const formatTime = useFormatTime();
  const principal = principalOf(secret.relationships?.updatedBy?.data);
  const names = usePrincipalNames(principal?.type === "users" ? [principal] : []);
  return (
    <>
      {formatTime(secret.attributes.updatedAt)}
      {principal !== undefined && (
        <>
          {` ${t("detailUpdatedBy")} `}
          {principal.type === "service-accounts" ? (
            <ConsumerName consumer={principal.id} />
          ) : (
            <PrincipalLink principal={principal} name={names.get(principal.id) ?? principal.id} />
          )}
        </>
      )}
    </>
  );
}
