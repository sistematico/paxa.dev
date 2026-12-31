"use client";

import { useEffect, useRef } from "react";
import NProgress from "nprogress";

const MIN_DISPLAY_MS = 250;
const HEARTBEAT_MS = 300;

interface TopLoaderProps {
  color?: string;
  height?: number;
  showSpinner?: boolean;
  speed?: number;
  zIndex?: number;
}

export default function TopLoader({
  color = "#29d",
  height = 3,
  showSpinner = true,
  speed = 200,
  zIndex = 1600,
}: TopLoaderProps) {
  const startTimeRef = useRef(0);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    NProgress.configure({
      showSpinner,
      speed,
      minimum: 0.2,
      trickle: false,
      template:
        '<div class="bar" role="bar"><div class="peg"></div></div><div class="spinner" role="spinner"><div class="spinner-icon"></div></div>',
    });

    function startProgress() {
      if (doneTimerRef.current) {
        clearTimeout(doneTimerRef.current);
        doneTimerRef.current = null;
      }
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
      }
      startTimeRef.current = Date.now();
      NProgress.start();
      heartbeatRef.current = setInterval(
        () => NProgress.inc(0.06),
        HEARTBEAT_MS,
      );
    }

    function doneProgress() {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = MIN_DISPLAY_MS - elapsed;
      if (remaining > 0) {
        doneTimerRef.current = setTimeout(() => {
          if (heartbeatRef.current) {
            clearInterval(heartbeatRef.current);
            heartbeatRef.current = null;
          }
          NProgress.done();
          doneTimerRef.current = null;
        }, remaining);
      } else {
        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
          heartbeatRef.current = null;
        }
        NProgress.done();
      }
    }

    function findClosestAnchor(
      el: HTMLElement | null,
    ): HTMLAnchorElement | null {
      while (el && el.tagName.toLowerCase() !== "a") {
        el = el.parentElement;
      }
      return el as HTMLAnchorElement | null;
    }

    function handleClick(e: MouseEvent) {
      try {
        const anchor = findClosestAnchor(e.target as HTMLElement);
        if (!anchor?.href) return;

        const current = window.location.href;
        const target = new URL(anchor.href, current);

        if (target.origin !== window.location.origin) return;
        if (target.href === current) return;
        if (anchor.target === "_blank") return;
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

        const isSamePath =
          target.pathname === window.location.pathname &&
          target.search === window.location.search;

        if (isSamePath) return;

        startProgress();
      } catch {
        startProgress();
        doneProgress();
      }
    }

    const origPush = window.history.pushState.bind(window.history);
    window.history.pushState = (...args) => {
      doneProgress();
      return origPush(...args);
    };

    const origReplace = window.history.replaceState.bind(window.history);
    window.history.replaceState = (...args) => {
      doneProgress();
      return origReplace(...args);
    };

    function handlePopState() {
      doneProgress();
    }

    document.addEventListener("click", handleClick);
    window.addEventListener("popstate", handlePopState);

    // Browsers with the Navigation API (Chromium) drive client-side
    // navigation through window.navigation rather than history.pushState,
    // so the pushState/replaceState patches above never fire for them.
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    nav?.addEventListener("navigatesuccess", doneProgress);
    nav?.addEventListener("navigateerror", doneProgress);

    return () => {
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
      document.removeEventListener("click", handleClick);
      window.removeEventListener("popstate", handlePopState);
      nav?.removeEventListener("navigatesuccess", doneProgress);
      nav?.removeEventListener("navigateerror", doneProgress);
      window.history.pushState = origPush;
      window.history.replaceState = origReplace;
    };
  }, [showSpinner, speed]);

  return (
    <style>{`
      #nprogress { pointer-events: none }
      #nprogress .bar {
        background: ${color};
        position: fixed;
        z-index: ${zIndex};
        top: 0;
        left: 0;
        width: 100%;
        height: ${height}px;
      }
      #nprogress .peg {
        display: block;
        position: absolute;
        right: 0;
        width: 100px;
        height: 100%;
        box-shadow: 0 0 10px ${color}, 0 0 5px ${color};
        opacity: 1;
        transform: rotate(3deg) translate(0px, -4px);
      }
      #nprogress .spinner {
        display: block;
        position: fixed;
        z-index: ${zIndex};
        top: 15px;
        right: 15px;
      }
      /* While the menu button is shown: below the header, centered under it */
      @media (width < 64rem) {
        #nprogress .spinner {
          top: 4.75rem;
          right: calc(2.125rem - 9px);
        }
      }
      #nprogress .spinner-icon {
        width: 18px;
        height: 18px;
        box-sizing: border-box;
        border: 2px solid transparent;
        border-top-color: ${color};
        border-left-color: ${color};
        border-radius: 50%;
        animation: nprogress-spinner 400ms linear infinite;
      }
      /* Vertically centered in the header, which is 4.25rem tall. On the side
         it uses the margin around the container, when there is one, and never
         reaches the last menu item */
      @media (width >= 64rem) {
        #nprogress .spinner {
          --container: 64rem;
          top: calc(2.125rem - 12px);
          right: clamp(3px, (100vw - var(--container)) / 2, 15px);
        }
        #nprogress .spinner-icon {
          width: 24px;
          height: 24px;
          border-width: 3px;
        }
      }
      @media (width >= 80rem) {
        #nprogress .spinner { --container: 80rem }
      }
      @media (width >= 96rem) {
        #nprogress .spinner { --container: 96rem }
      }
      @keyframes nprogress-spinner {
        0% { transform: rotate(0deg) }
        100% { transform: rotate(360deg) }
      }
    `}</style>
  );
}
