import type { Dictionary } from "../types";

const en: Dictionary = {
  base: {
    title: "Pasha",
    subtitle: "The Code Nomad",
  },
  nav: {
    home: "Home",
    blog: "Blog",
    projects: "Projects",
    cheatsheets: "CheatSheets",
    snippets: "Snippets",
    bookmarks: "Bookmarks",
    contact: "Contact",
  },
  common: {
    filters: "Filters",
    activeFilters: "Active filters",
    clearFilters: "Clear",
    categories: "Categories",
    tags: "Tags",
    all: "All",
    technologies: "Technologies",
    stats: "Statistics",
    categoryLabel: "Category:",
    tagLabel: "Tag:",
    technologyLabel: "Technology:",
  },
  breadcrumb: {
    home: "Home",
  },
  home: {
    metaTitle: "Paxá — Where code meets the digital desert",
    metaDesc:
      "Home of Paxá, a fullstack developer on the web since 1997: blog, projects, snippets and cheatsheets on Linux, servers and programming.",
    tagline: "Where code meets the digital desert",
    p1: "Like a digital nomad crossing the infinite dunes of the web since 1997, I transform lines of code into oases of functionality.",
    p1Nomad: "digital nomad",
    p2: "For nearly three decades, I've navigated the Linux deserts (since 1999), mastering server storms and architecting application caravans that cross from frontend to backend without losing a drop of performance.",
    p2Decades: "three decades",
    p3: "My journey through the technological sands has made me a master of TypeScript, React, Next.js, and a keeper of secrets in Docker, Git, Node.js and Bun. Like a true Paxá of code, I command my domains with Shell Script, Python, and even explore the lands of Rust and Go.",
    p4: "In this digital oasis, you'll find hidden treasures: snippets as precious as rare spices, projects that shine like stars in the desert night sky, and ancestral knowledge (well, since the 2000s) about systems administration and web development.",
    p5: "Welcome to the Paxá's digital tent — where every line of code tells a story.",
    exploreProjects: "Explore Projects",
    sendMessage: "Send Message",
    tech: {
      TypeScript: {
        kind: "Programming language",
        text: "JavaScript with types: it catches mistakes in the editor, before the code reaches the browser.",
      },
      React: {
        kind: "UI library",
        text: "Builds screens out of components that update themselves whenever the data changes.",
      },
      Go: {
        kind: "Programming language",
        text: "Born at Google: simple, compiled and made for servers that handle many people at once.",
      },
      "Next.js": {
        kind: "Web framework",
        text: "Takes React to the server, with routing, rendering and optimizations built in.",
      },
      Vue: {
        kind: "UI framework",
        text: "Progressive: it can liven up a corner of a page or power the entire application.",
      },
      Svelte: {
        kind: "UI framework",
        text: "Does the heavy lifting at build time and ships lean JavaScript to the browser.",
      },
      Astro: {
        kind: "Web framework",
        text: "Made for content sites: it sends ready-made HTML and only the JavaScript you need.",
      },
      Docker: {
        kind: "Container platform",
        text: "Packs an application with everything it needs to run the same on any machine.",
      },
      Git: {
        kind: "Version control",
        text: "Keeps the history of the code and lets you travel back in time. Created by Linus Torvalds.",
      },
      "Node.js": {
        kind: "Runtime",
        text: "Runs JavaScript outside the browser, on servers and in command-line tools.",
      },
      Bun: {
        kind: "Runtime",
        text: "A JavaScript runtime, package manager, bundler and test runner in a single fast program.",
      },
      Linux: {
        kind: "Operating system",
        text: "The free kernel behind servers, Android phones and supercomputers.",
      },
      "Shell Script": {
        kind: "Scripting language",
        text: "Terminal commands gathered in a file to automate system tasks.",
      },
      Python: {
        kind: "Programming language",
        text: "Readable and versatile: from small scripts to data science and artificial intelligence.",
      },
      Rust: {
        kind: "Programming language",
        text: "Low-level performance with memory safety enforced by the compiler.",
      },
    },
    narration: {
      title: "Narration",
      play: "Play narration",
      pause: "Pause narration",
      seek: "Narration position",
      speed: "Speed",
    },
  },
  posts: {
    title: "Blog",
    metaTitle: "Blog - Paxá",
    metaDesc:
      "Paxá's blog: articles and tutorials on Linux, BSD, servers, DevOps, local artificial intelligence and software development.",
    noPostsFound: "No posts found",
    noPostsFor: "for",
    seeAllPosts: "See all posts →",
    relatedPosts: "Related posts",
  },
  snippets: {
    title: "Snippets",
    metaTitle: "Snippets",
    metaDesc:
      "A collection of useful, ready-to-copy code snippets: React, Tailwind CSS and other tools for everyday web development work.",
    noSnippetsFound: "No snippets found",
    seeAllSnippets: "See all snippets →",
    backToSnippets: "Back to snippets",
    totalSnippets: "Total snippets:",
  },
  cheatsheets: {
    title: "CheatSheets",
    metaTitle: "CheatSheets",
    metaDesc:
      "Quick references for the terminal, Linux and developer tools: Git, Docker, tmux, Vim, Neovim, systemd and the Yazi file manager.",
    noCheatSheetsFound: "No cheatsheet found",
    seeAllCheatSheets: "See all cheatsheets →",
    backToCheatSheets: "Back to cheatsheets",
    totalCheatSheets: "Total cheatsheets:",
  },
  projects: {
    title: "Projects",
    metaTitle: "Projects",
    metaDesc:
      "Browse Paxá's projects: web applications, tools and open source experiments built with TypeScript, Next.js, Kotlin and more.",
    featured: "Featured Projects",
    noProjectsFound: "No projects found",
    noProjectsFor: "with",
    seeAllProjects: "See all projects →",
    totalProjects: "Total projects:",
  },
  bookmarks: {
    title: "Bookmarks",
    metaTitle: "Bookmarks",
    metaDesc:
      "Paxá's favorite links and resources: tools, documentation, components and useful references for people who build for the web.",
    noBookmarksFound: "No bookmarks found",
    noBookmarksFor: "for",
    seeAllBookmarks: "See all bookmarks →",
    totalBookmarks: "Total bookmarks:",
  },
  contact: {
    title: "Contact",
    metaTitle: "Contact - Paxá",
    metaDesc:
      "Get in touch with me to discuss projects, collaborations, or just to have a chat about web development.",
    description:
      "I'm always open to new journeys. Whether for a project, collaboration, or just to exchange ideas about the world of web development.",
    formTitle: "Send a Message",
    formDesc: "Have a project in mind? Let's talk!",
    nameLabel: "Name",
    emailLabel: "Email",
    subjectLabel: "Subject",
    messageLabel: "Message",
    submitButton: "Send Message",
    sendingButton: "Sending...",
  },
  toc: {
    title: "On this page",
  },
  footer: {
    taglines: [
      "Where code meets the digital desert",
      "Crossing the dunes of the web since 1997",
      "Every line of code tells a story",
      "An oasis of Linux, servers and coffee",
      "Taming server storms",
      "Mirages don't pass code review",
    ],
  },
};

export default en;
