const base = "/images/paxa-flutuante";

export default function FloatingPaxa({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`floating-paxa mx-auto w-3/5 max-w-72 md:max-w-80 lg:w-full lg:max-w-none ${className}`}
    >
      <img
        src={`${base}-800.webp`}
        srcSet={`${base}-480.webp 480w, ${base}-800.webp 800w, ${base}.webp 1254w`}
        sizes="(min-width: 80rem) 30rem, (min-width: 64rem) 24rem, (min-width: 48rem) 20rem, min(60vw, 18rem)"
        width={1254}
        height={1254}
        // Decorative: the text beside it already introduces the author
        alt=""
        fetchPriority="high"
        decoding="async"
        className="floating-paxa-image h-auto w-full"
      />
      <div aria-hidden="true" className="floating-paxa-shadow" />
    </div>
  );
}
