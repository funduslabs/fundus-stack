import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createAddressBook } from "../addressing/createAddressBook.ts";
import type { IAddressBook } from "../addressing/interfaces/IAddressBook.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";

/** Which host is the address of which tenant, asked of `service-platform` and remembered. */
export const useAddressBook: IMemoized<IAddressBook> = memoize(() =>
  createAddressBook({ config: useGatewayConfig(), transport: useInternalTransport() }),
);
