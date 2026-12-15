/** Receives one event while its component is mounted, the handler of `useEvent`. */
export interface IEventHandler<TPayload> {
  (payload: TPayload): void;
}
