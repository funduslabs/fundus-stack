import type { ICustomerModule, IVersionedCustomerModule } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  useCustomerModule,
  usePlatformClient,
  valueOrThrow,
} from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import type { IRowEditing } from "../interfaces/IRowEditing.ts";

/**
 * The module of the list whose settings are open. It is read before the form
 * opens and again after a lost race (`412`), so the form can go on from the
 * current state, as on the module's page.
 *
 * @returns The module, and what opens and closes its form.
 */
export function useCustomerModuleEditing(): IRowEditing<ICustomerModule, IVersionedCustomerModule> {
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [id, setId] = useState<string>();
  const { data } = useCustomerModule(id);
  const readCurrent = useReadCurrent((row: ICustomerModule) =>
    client.customerModules.get(row.id).then(valueOrThrow),
  );
  const handleRead = (current: IVersionedCustomerModule): void => {
    queryClient.setQueryData(platformQueryKey(scope, "customerModules", "get", current.id), current);
    setId(current.id);
  };
  return {
    editing: id === undefined ? undefined : data,
    edit: (row) => readCurrent(row, handleRead),
    stopEditing: () => setId(undefined),
  };
}
