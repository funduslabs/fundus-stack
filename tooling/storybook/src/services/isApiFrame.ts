import type { IUnhandledFrame } from "../interfaces/IUnhandledFrame.ts";

/**
 * Whether a frame no handler answered is a request of the page's API
 * (`/api/…`), which should have been: anything else (Storybook, Vite,
 * fonts) passes through unnoticed.
 *
 * @param unhandled - The unanswered frame MSW reports; only its `frame` is read.
 * @returns `true` for an HTTP request whose path starts with `/api/`.
 */
export function isApiFrame({ frame }: IUnhandledFrame): boolean {
  if (frame.protocol !== "http") return false;
  const request: unknown = Reflect.get(Object(frame.data), "request");
  return request instanceof Request && new URL(request.url).pathname.startsWith("/api/");
}
