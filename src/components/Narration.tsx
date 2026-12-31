"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const SPEEDS = [1, 1.25, 1.5, 0.75];

interface NarrationProps {
  src: string;
  /** Length in seconds, so the total shows before the audio is downloaded */
  length: number;
  /** Start time of every word in the [data-narrated] elements, in order */
  words: number[];
  labels: {
    title: string;
    play: string;
    pause: string;
    seek: string;
    speed: string;
  };
}

function formatTime(seconds: number) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** One range per word of the narrated text, even across inline elements. */
function wordRanges(): Range[] {
  const ranges: Range[] = [];
  for (const block of document.querySelectorAll("[data-narrated]")) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes: { node: Node; start: number }[] = [];
    let text = "";
    while (walker.nextNode()) {
      nodes.push({ node: walker.currentNode, start: text.length });
      text += walker.currentNode.textContent;
    }
    const locate = (offset: number) => {
      const found = nodes.findLast(({ start }) => start <= offset) ?? nodes[0];
      return [found.node, offset - found.start] as const;
    };
    for (const { 0: word, index } of text.matchAll(/\S+/g)) {
      const range = document.createRange();
      const [endNode, endOffset] = locate(index + word.length - 1);
      range.setStart(...locate(index));
      range.setEnd(endNode, endOffset + 1);
      ranges.push(range);
    }
  }
  return ranges;
}

/** Plays the pre-recorded narration of the page (see scripts/narration.py). */
export default function Narration({
  src,
  length,
  words,
  labels,
}: NarrationProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(length);
  const [speed, setSpeed] = useState(SPEEDS[0]);

  // timeupdate only fires ~4x per second; follow the frames for a smooth bar
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      if (audioRef.current) setTime(audioRef.current.currentTime);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const wordIndex = words.findLastIndex((start) => start <= time);
  const marking = playing || time > 0;

  // Marks the spoken word through the CSS Custom Highlight API, which leaves
  // the DOM untouched. Styles: ::highlight(narration) in globals.css
  useEffect(() => {
    if (!marking || !("highlights" in CSS)) return;
    const ranges = wordRanges();
    // The text changed after the timings were made: better no mark than a wrong one
    if (ranges.length !== words.length || !ranges[wordIndex]) return;
    CSS.highlights.set("narration", new Highlight(ranges[wordIndex]));
    return () => {
      CSS.highlights.delete("narration");
    };
  }, [marking, wordIndex, words]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  const seek = (value: number) => {
    if (audioRef.current) audioRef.current.currentTime = value;
    setTime(value);
  };

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    if (audioRef.current) audioRef.current.playbackRate = next;
    setSpeed(next);
  };

  const Icon = playing ? Pause : Play;

  return (
    <section
      aria-label={labels.title}
      className="mx-auto mt-8 flex w-full max-w-sm items-center md:mx-0 gap-2.5 rounded-xl border border-border/50 bg-background-alt/70 py-1.5 pr-1.5 pl-2"
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? labels.pause : labels.play}
        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg bg-accent text-background transition-colors hover:bg-accent-hover"
      >
        <Icon
          className={`size-4 ${playing ? "" : "translate-x-px"}`}
          fill="currentColor"
        />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="truncate font-semibold">{labels.title}</span>
          <span className="shrink-0 text-xs text-nav-link tabular-nums">
            {formatTime(time)} / {formatTime(duration)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={Math.min(time, duration)}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label={labels.seek}
          aria-valuetext={`${formatTime(time)} / ${formatTime(duration)}`}
          className="narration-bar"
          style={
            {
              "--progress": `${(time / duration) * 100}%`,
            } as React.CSSProperties
          }
        />
      </div>

      <button
        type="button"
        onClick={cycleSpeed}
        aria-label={`${labels.speed}: ${speed}x`}
        className="w-11 shrink-0 cursor-pointer rounded-lg py-2 text-center text-xs font-semibold tabular-nums transition-colors hover:text-accent"
      >
        {speed}x
      </button>

      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          seek(0);
        }}
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          if (Number.isFinite(audio.duration)) setDuration(audio.duration);
          audio.playbackRate = speed;
        }}
      />
    </section>
  );
}
