/** How often the delivery log is read again while a delivery is still on its way, and otherwise. */
export const DELIVERY_REFRESH_MS = { inFlight: 5_000, idle: 30_000 } as const;
