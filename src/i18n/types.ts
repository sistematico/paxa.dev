export type TechName =
  | "TypeScript"
  | "React"
  | "Go"
  | "Next.js"
  | "Vue"
  | "Svelte"
  | "Astro"
  | "Docker"
  | "Git"
  | "Node.js"
  | "Bun"
  | "Linux"
  | "Shell Script"
  | "Python"
  | "Rust";

export interface TechInfo {
  /** What it is, in two or three words */
  kind: string;
  text: string;
}

export interface Dictionary {
  base: {
    title: string;
    subtitle: string;
  };
  nav: {
    home: string;
    blog: string;
    projects: string;
    cheatsheets: string;
    snippets: string;
    bookmarks: string;
    contact: string;
  };
  common: {
    filters: string;
    activeFilters: string;
    clearFilters: string;
    categories: string;
    tags: string;
    all: string;
    technologies: string;
    stats: string;
    categoryLabel: string;
    tagLabel: string;
    technologyLabel: string;
  };
  breadcrumb: {
    home: string;
  };
  home: {
    metaTitle: string;
    metaDesc: string;
    tagline: string;
    p1: string;
    p1Nomad: string;
    p2: string;
    p2Decades: string;
    p3: string;
    p4: string;
    p5: string;
    exploreProjects: string;
    sendMessage: string;
    tech: Record<TechName, TechInfo>;
    narration: {
      title: string;
      play: string;
      pause: string;
      seek: string;
      speed: string;
    };
  };
  posts: {
    title: string;
    metaTitle: string;
    metaDesc: string;
    noPostsFound: string;
    noPostsFor: string;
    seeAllPosts: string;
    relatedPosts: string;
  };
  snippets: {
    title: string;
    metaTitle: string;
    metaDesc: string;
    noSnippetsFound: string;
    seeAllSnippets: string;
    backToSnippets: string;
    totalSnippets: string;
  };
  cheatsheets: {
    title: string;
    metaTitle: string;
    metaDesc: string;
    noCheatSheetsFound: string;
    seeAllCheatSheets: string;
    backToCheatSheets: string;
    totalCheatSheets: string;
  };
  projects: {
    title: string;
    metaTitle: string;
    metaDesc: string;
    featured: string;
    noProjectsFound: string;
    noProjectsFor: string;
    seeAllProjects: string;
    totalProjects: string;
  };
  bookmarks: {
    title: string;
    metaTitle: string;
    metaDesc: string;
    noBookmarksFound: string;
    noBookmarksFor: string;
    seeAllBookmarks: string;
    totalBookmarks: string;
  };
  contact: {
    title: string;
    metaTitle: string;
    metaDesc: string;
    description: string;
    formTitle: string;
    formDesc: string;
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    submitButton: string;
    sendingButton: string;
  };
  toc: {
    title: string;
  };
  footer: {
    taglines: string[];
  };
}
