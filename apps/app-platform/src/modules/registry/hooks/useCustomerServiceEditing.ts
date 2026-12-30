import type { ICustomerService, IVersionedCustomerService } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  useCustomerService,
  usePlatformClient,
  valueOrThrow,
} from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import type { IRowEditing } from "../interfaces/IRowEditing.ts";

/**
 * The service of the list whose settings are open. It is read before the form
 * opens and again after a lost race (`412`), so the form can go on from the
 * current state, as on the service's page.
 *
 * @returns The service, and what opens and closes its form.
 */
export function useCustomerServiceEditing(): IRowEditing<ICustomerService, IVersionedCustomerService> {
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [id, setId] = useState<string>();
  const { data } = useCustomerService(id);
  const readCurrent = useReadCurrent((row: ICustomerService) =>
    client.customerServices.get(row.id).then(valueOrThrow),
  );
  const handleRead = (current: IVersionedCustomerService): void => {
    queryClient.setQueryData(platformQueryKey(scope, "customerServices", "get", current.id), current);
    setId(current.id);
  };
  return {
    editing: id === undefined ? undefined : data,
    edit: (row) => readCurrent(row, handleRead),
    stopEditing: () => setId(undefined),
  };
}
