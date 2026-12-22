import type { JSX } from "react";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import type { IConsumerNameProps } from "../interfaces/IConsumerNameProps.ts";
import { isResourceId } from "../services/isResourceId.ts";

/**
 * A service that uses a secret. The account of a customer service links to
 * its page; a product has no page of its own and shows its name.
 *
 * @param props The service account.
 * @returns The name.
 */
export function ConsumerName({ consumer }: IConsumerNameProps): JSX.Element {
  const { modules } = useHost();
  const isAccount = isResourceId(consumer);
  const account = { type: "service-accounts", id: consumer } as const;
  const names = usePrincipalNames(isAccount ? [account] : []);
  if (isAccount) return <PrincipalLink principal={account} name={names.get(consumer) ?? consumer} />;
  const product = modules.find(({ module }) => module.slug === consumer);
  return <span className="font-medium">{product?.module.name ?? consumer}</span>;
}
