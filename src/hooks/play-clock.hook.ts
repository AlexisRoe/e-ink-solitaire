import { useEffect } from "react";
import { useGameStore } from "@/stores/game.store";

/** Counts playing time only while the app is visible, and saves it when the app is left. */
export function usePlayClock(): void {
  useEffect(() => {
    const { pauseClock, resumeClock } = useGameStore.getState();
    /** Stops or restarts the clock with the visibility of the page. */
    const onVisibility = () => {
      if (document.visibilityState === "visible") resumeClock();
      else pauseClock();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pauseClock);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pauseClock);
    };
  }, []);
}
