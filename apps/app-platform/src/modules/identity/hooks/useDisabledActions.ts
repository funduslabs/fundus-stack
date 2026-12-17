import type { ILoginAction } from "@fundusstack/ui";
import { useCallback, useEffect, useRef, useState } from "react";

/** The actions of the `LoginScreen` that are off for a while, and how to turn one off. */
export interface DisabledActions {
  readonly disabledActions: readonly ILoginAction[];
  readonly disableFor: (action: ILoginAction, seconds: number) => void;
}

/** Actions that are off for some seconds after a `429`; their timers end with the screen. */
export function useDisabledActions(): DisabledActions {
  const [disabledActions, setDisabledActions] = useState<readonly ILoginAction[]>([]);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const disableFor = useCallback((action: ILoginAction, seconds: number) => {
    setDisabledActions((actions) => (actions.includes(action) ? actions : [...actions, action]));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setDisabledActions((actions) => actions.filter((other) => other !== action));
    }, seconds * 1000);
    timers.current.add(timer);
  }, []);
  useEffect(() => {
    const pendingTimers = timers.current;
    return () => {
      for (const timer of pendingTimers) clearTimeout(timer);
    };
  }, []);
  return { disabledActions, disableFor };
}
