import * as React from "react";

export type Presence = {
  /** Render the overlay. Stays true while the exit animation plays. */
  present: boolean;
  /** `data-state` for the element: the recipes key their exit animation off `closed`. */
  state: "open" | "closed";
};

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * Keeps an overlay mounted after `open` turns false, long enough for its exit animation.
 * The element gets `data-state="closed"`; once its `animationend` fires it unmounts. With no
 * exit animation (reduced motion, no stylesheet, tests) it unmounts at once. A safety timeout
 * covers a missed event, so an overlay can never get stuck on screen.
 */
export function usePresence(open: boolean, ref: React.RefObject<HTMLElement | null>): Presence {
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);

  React.useEffect(() => {
    if (open || !present) return;
    const node = ref.current;
    const name = node && !prefersReducedMotion() ? window.getComputedStyle(node).animationName : "";
    if (!node || !name || name === "none") {
      setPresent(false);
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setPresent(false);
    };
    const onEnd = (event: AnimationEvent) => {
      if (event.target === node) finish();
    };
    node.addEventListener("animationend", onEnd);
    node.addEventListener("animationcancel", onEnd);
    const timer = window.setTimeout(finish, 600);
    return () => {
      node.removeEventListener("animationend", onEnd);
      node.removeEventListener("animationcancel", onEnd);
      window.clearTimeout(timer);
    };
  }, [open, present, ref]);

  return { present: open || present, state: open ? "open" : "closed" };
}
