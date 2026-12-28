import { cn } from "@fundusstack/module-sdk/components";
import { ChevronRight } from "lucide-react";
import type { JSX } from "react";
import type { ISubteamsToggleProps } from "../interfaces/ISubteamsToggleProps.ts";
import { useTeamContentText } from "../hooks/useTeamContentText.ts";

/**
 * The small line below a team in the tree that says how many subteams and members are below it, and shows or hides them.
 *
 * @param props The team, whether its members count, whether they show and the toggle.
 * @returns A list with the line, so that the lines of the tree lead to it.
 */
export function SubteamsToggle(props: ISubteamsToggleProps): JSX.Element {
  const { team, isOpen, onToggle } = props;
  const content = useTeamContentText(props);
  return (
    <ul>
      {/* The line of the tree that leads on from here comes and goes with what is below, not after it. */}
      <li
        className={cn(
          "before:block! before:transition-opacity before:duration-200 before:ease-snappy",
          isOpen ? "before:opacity-100" : "before:opacity-0",
        )}
      >
        <div className="relative flex border border-transparent ps-1">
          <button
            type="button"
            aria-label={`${content}: ${team.name ?? team.id}`}
            aria-expanded={isOpen}
            className="flex cursor-pointer items-center gap-1 rounded-sm py-0.5 text-sm text-fg-muted focus-ring hover:text-fg"
            onClick={onToggle}
          >
            <ChevronRight
              aria-hidden="true"
              className={cn("size-3.5 shrink-0 transition-transform duration-200", { "rotate-90": isOpen })}
            />
            <span key={content} className="animate-fade-in">
              {content}
            </span>
          </button>
        </div>
      </li>
    </ul>
  );
}
