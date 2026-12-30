/** How long the mock API takes to answer: a random time between both, in milliseconds. */
export interface IMockApiDelay {
  /** The shortest time. */
  readonly min: number;
  /** The longest time. */
  readonly max: number;
}
