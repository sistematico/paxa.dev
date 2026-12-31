"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import NProgress from "nprogress";
import { SECTIONS } from "@/lib/sections";

/** Distances in CSS pixels, speed in pixels per millisecond */
const SLOP = 8;
const FLICK_DISTANCE = 40;
const FLICK_SPEED = 0.5;
const PULL_TRIGGER = 64;
const PULL_MAX = 96;
/** Left to the browser, whose own back gesture starts at the screen edges */
const EDGE = 20;
/** Brings the page back if the navigation never happens */
const GIVE_UP = 8000;

const IGNORED = "input, textarea, select, iframe, [contenteditable='true']";

/** Whether something under the finger scrolls by itself along the axis. */
function hasScroller(target: Element, axis: "x" | "y") {
  for (
    let el: Element | null = target;
    el && el !== document.body;
    el = el.parentElement
  ) {
    const [content, visible] =
      axis === "x"
        ? [el.scrollWidth, el.clientWidth]
        : [el.scrollHeight, el.clientHeight];
    if (content <= visible + 1) continue;
    const style = getComputedStyle(el);
    if (/auto|scroll/.test(axis === "x" ? style.overflowX : style.overflowY)) {
      return true;
    }
  }
  return false;
}

/** Where a swipe leads: 1 is to the left (forward), -1 to the right (back). */
function destination(pathname: string, direction: 1 | -1) {
  // The locale is only part of the path in development
  const prefix = pathname.match(/^\/(?:pt|en)(?=\/|$)/)?.[0] ?? "";
  const path = pathname.slice(prefix.length) || "/";
  const index = SECTIONS.findIndex(
    (section) =>
      path === section || (section !== "/" && path.startsWith(`${section}/`)),
  );
  if (index < 0) return null;

  const isItem = path !== SECTIONS[index];
  if (isItem && direction === 1) return null;
  const section = SECTIONS[isItem ? index : index + direction];
  if (!section) return null;
  return { href: section === "/" ? prefix || "/" : prefix + section, isItem };
}

// Touch only: swiping sideways moves between the sections, or from a post,
// snippet or cheatsheet back to its list; pulling down at the top reloads.
export default function TouchGestures() {
  const router = useRouter();
  const pathname = usePathname();
  const spinnerRef = useRef<HTMLDivElement>(null);
  /** Direction of the swipe whose page is still loading */
  const pendingRef = useRef<0 | 1 | -1>(0);
  const giveUpRef = useRef(0);
  /** How the current page was reached, to know if "back" leads to its list */
  const visitRef = useRef({ from: "", path: pathname, entries: 0 });

  useLayoutEffect(() => {
    const visit = visitRef.current;
    if (visit.path !== pathname) {
      visitRef.current = {
        from: visit.path,
        path: pathname,
        entries: window.history.length,
      };
    }

    const direction = pendingRef.current;
    if (!direction) return;
    pendingRef.current = 0;
    window.clearTimeout(giveUpRef.current);
    const main = document.querySelector("main");
    if (!main) return;
    for (const animation of main.getAnimations()) animation.cancel();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    main.animate(
      [
        { transform: `translateX(${direction * 30}%)`, opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [pathname]);

  useEffect(() => {
    const main = document.querySelector("main");
    const spinner = spinnerRef.current;
    if (!main || !spinner) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let start: { x: number; y: number; time: number; target: Element } | null =
      null;
    let mode: "undecided" | "swipe" | "pull" = "undecided";
    let dx = 0;
    let pull = 0;
    let reloading = false;

    const drag = (x: number) => {
      if (reducedMotion.matches) return;
      main.style.transform = `translateX(${x}px)`;
      main.style.opacity = String(1 - Math.min(0.5, Math.abs(x) / 500));
    };

    const settle = (to: Keyframe, options: KeyframeAnimationOptions) => {
      const { transform, opacity } = main.style;
      main.style.transform = "";
      main.style.opacity = "";
      if (reducedMotion.matches) return;
      main.animate([{ transform, opacity }, to], {
        easing: "ease-out",
        ...options,
      });
    };

    const showSpinner = (distance: number, animated: boolean) => {
      const ratio = Math.min(1, distance / PULL_TRIGGER);
      spinner.style.transition = animated ? "" : "none";
      spinner.style.opacity = String(ratio);
      spinner.style.transform = `translate(-50%, ${distance}px)`;
      spinner.style.setProperty("--pull", String(ratio));
    };

    const cancel = () => {
      if (mode === "swipe") {
        settle({ transform: "none", opacity: 1 }, { duration: 200 });
      }
      if (mode === "pull") showSpinner(0, true);
      start = null;
      mode = "undecided";
    };

    const onStart = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        // A second finger means zoom
        if (start) cancel();
        return;
      }
      const touch = event.touches[0];
      const target = event.target as Element;
      if (
        reloading ||
        pendingRef.current ||
        (window.visualViewport?.scale ?? 1) > 1.01 ||
        target.closest(IGNORED) ||
        document.querySelector("header [aria-expanded='true']") ||
        window.getSelection()?.isCollapsed === false
      ) {
        return;
      }
      start = {
        x: touch.clientX,
        y: touch.clientY,
        time: event.timeStamp,
        target,
      };
      mode = "undecided";
      dx = 0;
      pull = 0;
    };

    const onMove = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.touches[0];
      dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;

      if (mode === "undecided") {
        if (Math.hypot(dx, dy) < SLOP) return;
        const atEdge =
          start.x < EDGE ||
          start.x > document.documentElement.clientWidth - EDGE;
        if (Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (!atEdge && event.cancelable && !hasScroller(start.target, "x")) {
            mode = "swipe";
          }
        } else if (
          dy > Math.abs(dx) &&
          window.scrollY <= 0 &&
          !hasScroller(start.target, "y")
        ) {
          mode = "pull";
        }
        if (mode === "undecided") {
          // An ordinary scroll
          start = null;
          return;
        }
      }

      if (event.cancelable) event.preventDefault();
      if (mode === "swipe") {
        const leads = destination(visitRef.current.path, dx < 0 ? 1 : -1);
        // Resists when there is nowhere to go
        drag(leads ? dx : dx * 0.2);
      } else {
        pull = Math.min(PULL_MAX, Math.max(0, dy) * 0.45);
        showSpinner(pull, false);
      }
    };

    const onEnd = (event: TouchEvent) => {
      if (!start) return;
      if (mode === "pull" && pull >= PULL_TRIGGER) {
        reloading = true;
        showSpinner(PULL_TRIGGER, true);
        spinner.dataset.loading = "true";
        // The spinner keeps turning until the new page replaces this one
        window.location.reload();
        return;
      }

      const distance = Math.abs(dx);
      const speed = distance / Math.max(1, event.timeStamp - start.time);
      const direction = dx < 0 ? 1 : -1;
      const leads =
        mode === "swipe" &&
        (distance > Math.min(130, window.innerWidth * 0.3) ||
          (distance > FLICK_DISTANCE && speed > FLICK_SPEED)) &&
        destination(visitRef.current.path, direction);
      if (!leads) {
        cancel();
        return;
      }

      start = null;
      mode = "undecided";
      pendingRef.current = direction;
      settle(
        { transform: `translateX(${direction * -40}%)`, opacity: 0 },
        { duration: 160, fill: "forwards" },
      );
      giveUpRef.current = window.setTimeout(() => {
        pendingRef.current = 0;
        for (const animation of main.getAnimations()) animation.cancel();
        NProgress.done();
      }, GIVE_UP);

      // Finished by TopLoader
      NProgress.start();
      const { from, entries } = visitRef.current;
      if (
        leads.isItem &&
        from === leads.href &&
        entries === window.history.length
      ) {
        // Keeps the filters and the scroll position of the list
        router.back();
      } else {
        router.push(leads.href);
      }
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd);
    document.addEventListener("touchcancel", cancel);
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", cancel);
      window.clearTimeout(giveUpRef.current);
    };
  }, [router]);

  return (
    <div ref={spinnerRef} aria-hidden="true" className="pull-spinner">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
        <circle cx="12" cy="12" r="9" pathLength="100" />
      </svg>
    </div>
  );
}
