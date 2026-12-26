import type { ILoginAction } from "@fundusstack/module-sdk/components";
import { useCallback, useEffect, useRef, useState } from "react";
import type { IDisabledActions } from "../interfaces/IDisabledActions.ts";

/**
 * Actions of the `LoginScreen` that are off for some seconds after a
 * `429`; their timers end with the screen.
 *
 * @returns The actions that are off, and how to turn one off.
 */
export function useDisabledActions(): IDisabledActions {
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
