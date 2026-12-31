/** Site sections, in the order of the menu and of the swipe navigation. */
export const SECTIONS = [
  "/",
  "/posts",
  "/projetos",
  "/cheatsheets",
  "/snippets",
  "/favoritos",
  "/contato",
] as const;

export type Section = (typeof SECTIONS)[number];
