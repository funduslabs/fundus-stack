import { type JSX, useContext, useState } from "react";
import type { IFormProblemProps } from "../interfaces/IFormProblemProps.ts";
import { FormContext } from "../providers/FormContext.ts";

/**
 * What is missing in a `Form` where no `Field` can say it, e.g. a choice from a list. It shows once the
 * user submits, until the problem is solved.
 *
 * @param props See {@link IFormProblemProps}.
 * @returns The message, or nothing.
 */
export function FormProblem({ problem }: IFormProblemProps): JSX.Element | null {
  const submitCount = useContext(FormContext) ?? 0;
  const [solvedAt, setSolvedAt] = useState(submitCount);
  // Solved after the last submission: a new problem waits for the next one.
  if (!problem && solvedAt !== submitCount) setSolvedAt(submitCount);
  if (!problem || solvedAt === submitCount) return null;
  return (
    <p role="alert" data-slot="form-problem" className="text-sm font-medium text-danger-fg">
      {problem}
    </p>
  );
}
