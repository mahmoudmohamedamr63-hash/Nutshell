/**
 * One rAF loop for the whole landing page. Every scroll-driven component
 * reads its own rect and writes styles directly — nothing goes through
 * React state while scrolling, so scrolling never re-renders.
 */

type Tick = (time: number) => void;

const subscribers = new Set<Tick>();
let raf = 0;

function ensureLoop() {
  if (raf !== 0 || typeof window === "undefined") return;
  const loop = (time: number) => {
    subscribers.forEach((fn) => fn(time));
    if (subscribers.size > 0) {
      raf = window.requestAnimationFrame(loop);
    } else {
      raf = 0;
    }
  };
  raf = window.requestAnimationFrame(loop);
}

export function onFrame(fn: Tick): () => void {
  subscribers.add(fn);
  ensureLoop();
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && raf !== 0 && typeof window !== "undefined") {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

/** Smooth-scrolls to an in-page hash like `#subjects`, or to the top for `#top`. */
export function scrollToHash(hash: string) {
  if (typeof window === "undefined") return;
  const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    target.scrollIntoView({ behavior: "smooth" });
  }
  window.history.replaceState(null, "", hash === "#top" ? " " : hash);
}
