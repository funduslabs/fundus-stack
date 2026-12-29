import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IDeletionRefusalProps } from "../interfaces/IDeletionRefusalProps.ts";
import { ConsumerName } from "./ConsumerName.tsx";
import { ConsumerSecret } from "./ConsumerSecret.tsx";

/**
 * Why something was not deleted; when services still use it, which ones and for what.
 *
 * @param props The error and the services.
 * @returns The alert.
 */
export function DeletionRefusal({ error, blocking }: IDeletionRefusalProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  if (blocking === undefined)
    return (
      <Alert tone="danger" role="alert" title={t.fixed("deleteFailed")}>
        {describe(error)}
      </Alert>
    );
  return (
    <Alert tone="warning" role="alert" title={t.fixed("deleteBlocked")}>
      <p>{t.fixed("deleteBlockedDescription")}</p>
      <ul className="mt-2 flex max-h-48 flex-col gap-2 overflow-y-auto">
        {blocking.consumers.map(({ id, consumer, reference, purpose }) => (
          <li key={id} className="flex flex-col items-start gap-1">
            <ConsumerName consumer={consumer} />
            <ConsumerSecret reference={reference} />
            {purpose !== undefined && <span className="font-mono text-sm break-all">{purpose}</span>}
          </li>
        ))}
      </ul>
      {blocking.hasMore && <p className="mt-2">{t.fixed("deleteBlockedMore")}</p>}
    </Alert>
  );
}
