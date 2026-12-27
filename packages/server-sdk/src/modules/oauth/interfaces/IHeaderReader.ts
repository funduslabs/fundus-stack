/**
 * Reads a header value pattern by pattern, from a position that moves past
 * every match.
 */
export interface IHeaderReader {
  /** Matches the pattern at the position and moves past the match. */
  match(pattern: RegExp): RegExpExecArray | null;
  /** The position in the header. */
  position(): number;
  /** Moves back to an earlier position. */
  moveTo(position: number): void;
  /** Whether the whole header has been read. */
  isDone(): boolean;
}
