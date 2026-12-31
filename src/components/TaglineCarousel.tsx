"use client";

import { useState } from "react";

interface TaglineCarouselProps {
  taglines: string[];
}

// Each tagline fades in, rests and fades out in a single CSS animation
// (globals.css, "Footer taglines"); when it ends, the next one is mounted.
export default function TaglineCarousel({ taglines }: TaglineCarouselProps) {
  const [step, setStep] = useState(0);

  return (
    <div className="flex min-h-5 items-center justify-center text-center text-sm text-muted">
      <span
        key={step}
        className="footer-tagline"
        onAnimationEnd={() => setStep((current) => current + 1)}
      >
        {taglines[step % taglines.length]}
      </span>
    </div>
  );
}
