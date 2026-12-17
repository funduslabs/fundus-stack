import type { ExchangeCache } from "./interfaces/ExchangeCache.ts";

/**
 * The body of an event stream that the gateway opened with the JWT of an
 * exchanged credential (policy § 9.5 (2)): passed on as it comes, and closed
 * once the authorisation server revoked that credential (sign-out,
 * revocation, deactivation), which the gateway checks every `intervalMs`.
 * The service behind it, which saw only the JWT, cannot tell. Closing the
 * stream cancels the request to the service.
 */
export function closeOnRevocation(input: {
  readonly body: ReadableStream<Uint8Array>;
  readonly credentialHash: string;
  readonly cache: ExchangeCache;
  readonly intervalMs: number;
}): ReadableStream<Uint8Array> {
  const reader = input.body.getReader();
  let timer: NodeJS.Timeout | undefined;
  let checking = false;
  let ended = false;
  const end = (): void => {
    ended = true;
    clearInterval(timer);
  };
  return new ReadableStream<Uint8Array>({
    start: (controller) => {
      timer = setInterval(() => {
        if (checking || ended) return;
        checking = true;
        void input.cache
          .isRevoked(input.credentialHash)
          .then((revoked) => {
            if (!revoked || ended) return;
            end();
            reader.cancel().catch(() => {});
            controller.close();
          })
          .finally(() => {
            checking = false;
          });
      }, input.intervalMs);
    },
    pull: async (controller) => {
      try {
        const { done, value } = await reader.read();
        if (ended) return;
        if (done) {
          end();
          controller.close();
          return;
        }
        controller.enqueue(value);
      } catch (error) {
        if (ended) return;
        end();
        controller.error(error);
      }
    },
    cancel: async (reason) => {
      end();
      await reader.cancel(reason).catch(() => {});
    },
  });
}
