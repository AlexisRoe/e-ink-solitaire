import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { useViewport } from "@/hooks/viewport.hook";

/** Size of an element in pixels. */
interface Size {
  /** Inner width. */
  width: number;
  /** Inner height. */
  height: number;
}

/** Measures the element the returned ref is on, again after every resize of the window. */
export function useTableSize(): { ref: RefObject<HTMLDivElement | null>; size: Size } {
  const ref = useRef<HTMLDivElement>(null);
  const { layoutKey } = useViewport();
  const [size, setSize] = useState<Size>({ width: window.innerWidth, height: window.innerHeight });

  // biome-ignore lint/correctness/useExhaustiveDependencies: measure again after a resize
  useLayoutEffect(() => {
    const element = ref.current;

    if (element?.clientWidth) {
      setSize({ width: element.clientWidth, height: element.clientHeight });
    }
  }, [layoutKey]);

  return { ref, size };
}
