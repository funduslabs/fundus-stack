import type { ChangeEvent } from "react";

/** The value of an input bound to a field of a draft, and what takes its change. */
export interface IDraftInput {
  /** What the field holds. */
  readonly value: string;
  /** Writes what was typed into the draft. */
  readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}
