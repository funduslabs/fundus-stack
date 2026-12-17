import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type JSX, useState } from "react";
import type { IAuthQueryProviderProps } from "../interfaces/IAuthQueryProviderProps.ts";

/**
 * The query client of a screen without the console, which runs without
 * the console's: a request that fails is not repeated (the screen decides
 * what follows, and a `429` must not be answered with more requests), and
 * a read is not repeated when the window gets the focus again.
 *
 * @param props See {@link IAuthQueryProviderProps}.
 * @returns The screen with its query client.
 */
export function AuthQueryProvider({ children }: IAuthQueryProviderProps): JSX.Element {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false },
          mutations: { retry: false },
        },
      }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
