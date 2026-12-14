/** A function that creates its value on the first call and returns the same one afterwards. */
export interface IMemoized<TValue> {
  (): TValue;
  /** Forgets the value, so that the next call creates it again; for tests. */
  readonly reset: () => void;
}
