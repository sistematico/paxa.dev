"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  SiAstro,
  SiBun,
  SiDocker,
  SiGit,
  SiGnubash,
  SiGo,
  SiLinux,
  SiNextdotjs,
  SiNodedotjs,
  SiPython,
  SiReact,
  SiRust,
  SiSvelte,
  SiTypescript,
  SiVuedotjs,
} from "@icons-pack/react-simple-icons";
import type { TechInfo, TechName } from "@/i18n/types";

const ICONS: Record<TechName, typeof SiGo> = {
  Astro: SiAstro,
  Bun: SiBun,
  Docker: SiDocker,
  Git: SiGit,
  Go: SiGo,
  Linux: SiLinux,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  Python: SiPython,
  React: SiReact,
  Rust: SiRust,
  "Shell Script": SiGnubash,
  Svelte: SiSvelte,
  TypeScript: SiTypescript,
  Vue: SiVuedotjs,
};

/** Milliseconds for the sand to build the card and to flow back */
const FORM = 700;
const DISSOLVE = 450;
/** Share of the animation between the first and the last grain taking off */
const STAGGER = 0.4;
/** Mouse only: ignores quick passes and allows reaching the card */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 140;
/** Distances in CSS pixels */
const GAP = 12;
const MARGIN = 16;
const HEADER = 72;
const SPILL = 70;

interface Grain {
  fromX: number;
  fromY: number;
  x: number;
  y: number;
  delay: number;
  wind: number;
  lift: number;
  size: number;
  /** Index in the palette: text, icon, card and card edge */
  color: number;
}

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/**
 * Redraws the card on a canvas, one color channel per material, and turns it
 * into grains that start inside `source` (the word, relative to the card).
 */
function createGrains(card: HTMLElement, source: DOMRect): Grain[] {
  const box = card.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const buffer = document.createElement("canvas");
  buffer.width = Math.ceil(box.width * dpr);
  buffer.height = Math.ceil(box.height * dpr);
  const ctx = buffer.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#00f";
  ctx.beginPath();
  ctx.roundRect(0, 0, box.width, box.height, 12);
  ctx.fill();

  ctx.fillStyle = "#f00";
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!parent || parent.closest("svg")) continue;
    const style = getComputedStyle(parent);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ascent = ctx.measureText("x").fontBoundingBoxAscent;
    // Word by word, so the lines break exactly where the browser broke them
    for (const { 0: word, index } of (node.textContent ?? "").matchAll(
      /\S+/g,
    )) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const rect = range.getBoundingClientRect();
      ctx.fillText(word, rect.left - box.left, rect.top - box.top + ascent);
    }
  }

  const svg = card.querySelector("svg");
  if (svg) {
    const rect = svg.getBoundingClientRect();
    ctx.translate(rect.left - box.left, rect.top - box.top);
    ctx.scale(rect.width / 24, rect.height / 24);
    ctx.fillStyle = "#0f0";
    for (const path of svg.querySelectorAll("path")) {
      ctx.fill(new Path2D(path.getAttribute("d") ?? ""));
    }
  }

  const { data } = ctx.getImageData(0, 0, buffer.width, buffer.height);
  const step = Math.max(1, Math.round(dpr));
  const grains: Grain[] = [];
  for (let row = 0; row * step < buffer.height; row++) {
    for (let col = 0; col * step < buffer.width; col++) {
      const x = col * step;
      const y = row * step;
      const pixel = (y * buffer.width + x) * 4;
      let color = -1;
      if (data[pixel] > 110) color = 0;
      else if (data[pixel + 1] > 110) color = 1;
      // The background needs far fewer grains than the letters
      else if (data[pixel + 2] > 110 && row % 3 === 0 && col % 3 === 0) {
        color = Math.random() < 0.65 ? 2 : 3;
      }
      if (color < 0) continue;
      grains.push({
        fromX: source.x + Math.random() * source.width,
        fromY: source.y + (0.3 + Math.random() * 0.6) * source.height,
        x: x / dpr,
        y: y / dpr,
        delay: ((x / buffer.width) * 0.6 + Math.random() * 0.4) * STAGGER,
        wind: 8 + Math.random() ** 2 * 60,
        lift: (Math.random() - 0.5) * 36,
        size: color > 1 ? 1.6 : step / dpr,
        color,
      });
    }
  }
  // Fewer color changes while drawing, and letters on top of the background
  return grains.sort((a, b) => b.color - a.color);
}

interface TechCardProps {
  id: string;
  name: TechName;
  info: TechInfo;
  anchor: HTMLElement;
  closing: boolean;
  onGone: () => void;
}

function TechCard({ id, name, info, anchor, closing, onGone }: TechCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const grainsRef = useRef<Grain[] | null>(null);
  /** 0 = all the sand is in the word, 1 = the card is built */
  const progressRef = useRef(0);
  const goneRef = useRef(onGone);
  const Icon = ICONS[name];

  useEffect(() => {
    goneRef.current = onGone;
  });

  // Above the word when it fits, below otherwise, never past the screen edges
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const place = () => {
      const lines = anchor.getClientRects();
      const first = lines[0];
      const last = lines[lines.length - 1];
      if (!first) return;
      const width = card.offsetWidth;
      const height = card.offsetHeight;
      const below = first.top - height - GAP < HEADER;
      const line = below ? last : first;
      const center = line.left + line.width / 2;
      const screen = document.documentElement.clientWidth;
      const left = clamp(center - width / 2, MARGIN, screen - width - MARGIN);
      const top = below ? last.bottom + GAP : first.top - height - GAP;
      card.style.left = `${left + window.scrollX}px`;
      card.style.top = `${top + window.scrollY}px`;
      card.style.setProperty(
        "--arrow",
        `${clamp(center - left, 20, width - 20)}px`,
      );
      card.dataset.side = below ? "bottom" : "top";
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [anchor]);

  // Runs forwards or backwards from wherever the sand is, so leaving the word
  // halfway through never makes it jump
  useLayoutEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!card || !canvas || !ctx) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.style.opacity = closing ? "0" : "1";
      progressRef.current = closing ? 0 : 1;
      if (!closing) return;
      const timer = window.setTimeout(() => goneRef.current(), 150);
      return () => window.clearTimeout(timer);
    }

    const box = card.getBoundingClientRect();
    const lines = anchor.getClientRects();
    const word =
      (card.dataset.side === "bottom" ? lines[lines.length - 1] : lines[0]) ??
      box;
    const source = new DOMRect(
      word.left - box.left,
      word.top - box.top,
      word.width,
      word.height,
    );
    grainsRef.current ??= createGrains(card, source);
    const grains = grainsRef.current;

    // Kept inside the page, or the canvas would create a horizontal scroll
    const screen = document.documentElement.clientWidth;
    const left = Math.max(0, box.left - SPILL);
    const right = Math.min(screen, box.right + SPILL);
    const top = Math.min(box.top, word.top) - 30;
    const bottom = Math.max(box.bottom, word.bottom) + 20;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round((right - left) * dpr);
    canvas.height = Math.round((bottom - top) * dpr);
    canvas.style.width = `${right - left}px`;
    canvas.style.height = `${bottom - top}px`;
    canvas.style.left = `${left + window.scrollX}px`;
    canvas.style.top = `${top + window.scrollY}px`;

    const style = getComputedStyle(card);
    const palette = [
      style.color,
      style.getPropertyValue("--color-accent"),
      style.backgroundColor,
      style.getPropertyValue("--color-border"),
    ];

    let previous = 0;
    let frame = requestAnimationFrame(function draw(now) {
      const elapsed = previous ? now - previous : 0;
      previous = now;
      const progress = clamp(
        progressRef.current + (closing ? -elapsed / DISSOLVE : elapsed / FORM),
      );
      progressRef.current = progress;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      card.style.opacity = String(clamp((progress - 0.6) / 0.25));
      if (progress === (closing ? 0 : 1)) {
        if (closing) goneRef.current();
        return;
      }

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        (box.left - left) * dpr,
        (box.top - top) * dpr,
      );
      // The real card takes over from the grains at the end
      const presence = 1 - clamp((progress - 0.82) / 0.18);
      let color = -1;
      for (const grain of grains) {
        const local = clamp((progress - grain.delay) / (1 - STAGGER));
        if (!local) continue;
        const t = local * local * (3 - 2 * local);
        const away = Math.sin(Math.PI * t);
        if (grain.color !== color) {
          color = grain.color;
          ctx.fillStyle = palette[color];
        }
        ctx.globalAlpha = Math.min(1, t * 4) * (1 - away * 0.3) * presence;
        ctx.fillRect(
          grain.fromX + (grain.x - grain.fromX) * t + away * grain.wind,
          grain.fromY + (grain.y - grain.fromY) * t + away * grain.lift,
          grain.size,
          grain.size,
        );
      }
      frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor, closing]);

  return createPortal(
    <>
      <div ref={cardRef} id={id} role="tooltip" className="tech-card">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
            <Icon title="" aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="font-bold">{name}</div>
            <div className="mt-0.5 text-xs">{info.kind}</div>
          </div>
        </div>
        <div className="mt-2.5 text-sm leading-normal">{info.text}</div>
      </div>
      <canvas
        ref={canvasRef}
        width={0}
        height={0}
        className="pointer-events-none absolute z-40 max-w-none"
      />
    </>,
    document.body,
  );
}

/** Closes the card that is open, so there is never more than one */
let dismissCurrent: (() => void) | null = null;

interface TechTermProps {
  name: TechName;
  info: TechInfo;
}

// A technology in the middle of a text: on hover, focus or tap, sand rises from
// the word and settles into a card about it, then flows back. The card lives
// outside the text, which the narration needs untouched to follow the words.
// Styles: "Tech terms" in globals.css
export default function TechTerm({ name, info }: TechTermProps) {
  const id = useId();
  const wordRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef(0);
  const pointerRef = useRef("");
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const open = phase === "open";

  const show = () => {
    window.clearTimeout(timerRef.current);
    setPhase("open");
  };
  const hide = () => {
    window.clearTimeout(timerRef.current);
    setPhase((current) => (current === "open" ? "closing" : current));
  };
  const later = (action: () => void, delay: number) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(action, delay);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (!open) return;
    const dismiss = () => {
      window.clearTimeout(timerRef.current);
      setPhase("closing");
    };
    dismissCurrent?.();
    dismissCurrent = dismiss;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (wordRef.current?.contains(target) || target.closest(".tech-card")) {
        return;
      }
      dismiss();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      if (dismissCurrent === dismiss) dismissCurrent = null;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: a real <button> can't wrap with the text nor be copied with it
    <span
      ref={wordRef}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-describedby={open ? id : undefined}
      className="tech-term"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") later(show, OPEN_DELAY);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") later(hide, CLOSE_DELAY);
      }}
      onPointerDown={(event) => {
        pointerRef.current = event.pointerType;
      }}
      onClick={() => {
        // The mouse already opened it by hovering
        if (open && pointerRef.current !== "mouse") hide();
        else show();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (open) hide();
        else show();
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) show();
      }}
      onBlur={hide}
    >
      {name}
      {phase !== "closed" && wordRef.current && (
        <TechCard
          id={id}
          name={name}
          info={info}
          anchor={wordRef.current}
          closing={!open}
          onGone={() => setPhase("closed")}
        />
      )}
    </span>
  );
}
