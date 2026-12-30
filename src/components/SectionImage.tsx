// object-position: the X axis keeps the subject in frame on the narrower
// mobile crop; the Y axis does the same on the wide desktop crop.
const positions = {
  inicio: "object-[100%_20%]",
  blog: "object-[0%_20%]",
  cheatsheets: "object-[50%_20%]",
  favoritos: "object-[80%_20%]",
  snippets: "object-[20%_20%]",
  contato: "object-[50%_20%]",
  projetos: "object-[100%_20%]",
} as const;

export type SectionName = keyof typeof positions;

export default function SectionImage({
  section,
  contained = false,
}: {
  section: SectionName;
  /** Set when rendered inside a max-w-4xl column instead of the full container */
  contained?: boolean;
}) {
  const base = `/images/sections/webp/${section}`;

  return (
    <img
      src={`${base}-1280.webp`}
      srcSet={`${base}-768.webp 768w, ${base}-1280.webp 1280w, ${base}.webp 2172w`}
      sizes={
        contained
          ? "(min-width: 56rem) 54rem, 100vw"
          : "(min-width: 96rem) 92rem, 100vw"
      }
      width={2172}
      height={724}
      // Decorative: the page heading already names the section
      alt=""
      fetchPriority="high"
      decoding="async"
      className={`mb-8 w-full rounded-lg object-cover aspect-5/2 sm:aspect-3/1 ${
        contained ? "" : "xl:aspect-4/1"
      } ${positions[section]}`}
    />
  );
}
