import { type IMemoized, memoize } from "@fundusstack/core";
import { createAddressBook } from "../addressing/createAddressBook.ts";
import type { AddressBook } from "../addressing/interfaces/AddressBook.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";

/** Which host is the address of which tenant, asked of `service-platform` and remembered. */
export const useAddressBook: IMemoized<AddressBook> = memoize(() =>
  createAddressBook({ config: useGatewayConfig(), transport: useInternalTransport() }),
);
