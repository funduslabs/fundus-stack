import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { ConsumerName } from "../components/ConsumerName.tsx";
import type { ISecretBindingResource } from "../interfaces/ISecretBindingResource.ts";
import { useFormatTime } from "./useFormatTime.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The columns of the services that use a secret: the service, the object or
 * declared name it uses it for, and since when.
 *
 * @returns The columns.
 */
export function useBindingColumns(): IDataTableColumn<ISecretBindingResource>[] {
  const t = useSecretsText();
  const formatTime = useFormatTime();
  return [
    {
      id: "service",
      header: t.fixed("usedByService"),
      cell: ({ relationships }) => <ConsumerName consumer={relationships?.consumer?.data?.id ?? "–"} />,
    },
    {
      id: "purpose",
      skeleton: "code",
      header: t.fixed("usedByPurpose"),
      cell: ({ attributes }) => (
        <span className="font-mono text-sm">{attributes.object ?? attributes.declaredName ?? "–"}</span>
      ),
    },
    {
      id: "since",
      header: t.fixed("usedBySince"),
      cell: ({ attributes }) => formatTime(attributes.createdAt),
    },
  ];
}
