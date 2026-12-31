import type { Dictionary } from "../types";

const pt: Dictionary = {
  base: {
    title: "Paxá",
    subtitle: "O Nômade do Código",
  },
  nav: {
    home: "Início",
    blog: "Blog",
    projects: "Projetos",
    cheatsheets: "CheatSheets",
    snippets: "Snippets",
    bookmarks: "Favoritos",
    contact: "Contato",
  },
  common: {
    filters: "Filtros",
    activeFilters: "Filtros ativos",
    clearFilters: "Limpar",
    categories: "Categorias",
    tags: "Tags",
    all: "Todas",
    technologies: "Tecnologias",
    stats: "Estatísticas",
    categoryLabel: "Categoria:",
    tagLabel: "Tag:",
    technologyLabel: "Tecnologia:",
  },
  breadcrumb: {
    home: "Início",
  },
  home: {
    metaTitle: "Paxá — Onde o código encontra o deserto digital",
    metaDesc:
      "Site do Paxá, desenvolvedor fullstack na web desde 1997: blog, projetos, snippets e cheatsheets sobre Linux, servidores e programação.",
    tagline: "Onde o código encontra o deserto digital",
    p1: "Como um nômade digital atravessando as dunas infinitas da web desde 1997, transformo linhas de código em oásis de funcionalidade.",
    p1Nomad: "nômade digital",
    p2: "Há quase três décadas, navego pelos desertos do Linux (desde 1999), dominando tempestades de servidores e arquitetando caravanas de aplicações que cruzam do frontend ao backend sem perder uma gota de performance.",
    p2Decades: "três décadas",
    p3: "Minha jornada através das areias tecnológicas me fez mestre em TypeScript, React, Next.js, e guardião de segredos em Docker, Git, Node.js e Bun. Como um verdadeiro Paxá do código, comando meus domínios com Shell Script, Python, e até mesmo exploro as terras de Rust e Go.",
    p4: "Neste oásis digital, você encontrará tesouros escondidos: snippets preciosos como especiarias raras, projetos que brilham como estrelas no céu noturno do deserto, e conhecimentos ancestrais (bem, desde os anos 2000) sobre administração de sistemas e desenvolvimento web.",
    p5: "Bem-vindo à tenda digital do Paxá — onde cada linha de código conta uma história.",
    exploreProjects: "Explorar Projetos",
    sendMessage: "Enviar Mensagem",
    tech: {
      TypeScript: {
        kind: "Linguagem de programação",
        text: "JavaScript com tipos: aponta os erros ainda no editor, antes de o código chegar ao navegador.",
      },
      React: {
        kind: "Biblioteca de interfaces",
        text: "Monta telas a partir de componentes que se atualizam sozinhos quando os dados mudam.",
      },
      Go: {
        kind: "Linguagem de programação",
        text: "Criada no Google: simples, compilada e feita para servidores que atendem muita gente ao mesmo tempo.",
      },
      "Next.js": {
        kind: "Framework web",
        text: "Leva o React ao servidor, com rotas, renderização e otimizações já prontas.",
      },
      Vue: {
        kind: "Framework de interfaces",
        text: "Progressivo: serve para dar vida a um trecho da página ou para construir a aplicação inteira.",
      },
      Svelte: {
        kind: "Framework de interfaces",
        text: "Faz o trabalho pesado na compilação e entrega ao navegador um JavaScript enxuto.",
      },
      Astro: {
        kind: "Framework web",
        text: "Feito para sites de conteúdo: envia HTML pronto e só o JavaScript necessário.",
      },
      Docker: {
        kind: "Plataforma de contêineres",
        text: "Empacota a aplicação com tudo de que ela precisa para rodar igual em qualquer máquina.",
      },
      Git: {
        kind: "Controle de versão",
        text: "Guarda a história do código e permite voltar no tempo. Criado por Linus Torvalds.",
      },
      "Node.js": {
        kind: "Ambiente de execução",
        text: "Executa JavaScript fora do navegador, em servidores e ferramentas de linha de comando.",
      },
      Bun: {
        kind: "Ambiente de execução",
        text: "Reúne runtime, gerenciador de pacotes, bundler e testes de JavaScript em um só programa veloz.",
      },
      Linux: {
        kind: "Sistema operacional",
        text: "O kernel livre que move servidores, celulares Android e supercomputadores.",
      },
      "Shell Script": {
        kind: "Linguagem de script",
        text: "Comandos do terminal reunidos em um arquivo para automatizar tarefas do sistema.",
      },
      Python: {
        kind: "Linguagem de programação",
        text: "Legível e versátil: vai de pequenos scripts à ciência de dados e à inteligência artificial.",
      },
      Rust: {
        kind: "Linguagem de programação",
        text: "Desempenho de baixo nível com segurança de memória garantida pelo compilador.",
      },
    },
    narration: {
      title: "Ouça esta página",
      play: "Ouvir a narração",
      pause: "Pausar a narração",
      seek: "Posição da narração",
      speed: "Velocidade",
    },
  },
  posts: {
    title: "Blog",
    metaTitle: "Blog - Paxá",
    metaDesc:
      "Blog do Paxá: artigos e tutoriais sobre Linux, BSD, servidores, DevOps, inteligência artificial local e desenvolvimento de software.",
    noPostsFound: "Nenhum post encontrado",
    noPostsFor: "para",
    seeAllPosts: "Ver todos os posts →",
    relatedPosts: "Posts relacionados",
  },
  snippets: {
    title: "Snippets",
    metaTitle: "Snippets",
    metaDesc:
      "Coleção de snippets de código úteis e prontos para copiar: React, Tailwind CSS, Arch Linux e outras ferramentas do dia a dia.",
    noSnippetsFound: "Nenhum snippet encontrado",
    seeAllSnippets: "Ver todos os snippets →",
    backToSnippets: "Voltar para snippets",
    totalSnippets: "Total de snippets:",
  },
  cheatsheets: {
    title: "CheatSheets",
    metaTitle: "CheatSheets",
    metaDesc:
      "Referências rápidas para terminal, Linux e ferramentas de desenvolvimento: Git, Docker, tmux, Vim, Neovim, systemd e Yazi.",
    noCheatSheetsFound: "Nenhum cheatsheet encontrado",
    seeAllCheatSheets: "Ver todos os cheatsheets →",
    backToCheatSheets: "Voltar para cheatsheets",
    totalCheatSheets: "Total de cheatsheets:",
  },
  projects: {
    title: "Projetos",
    metaTitle: "Projetos",
    metaDesc:
      "Veja os projetos do Paxá: aplicações web, ferramentas e experimentos de código aberto feitos com TypeScript, Next.js, Kotlin e mais.",
    featured: "Projetos em Destaque",
    noProjectsFound: "Nenhum projeto encontrado",
    noProjectsFor: "com",
    seeAllProjects: "Ver todos os projetos →",
    totalProjects: "Total de projetos:",
  },
  bookmarks: {
    title: "Favoritos",
    metaTitle: "Favoritos",
    metaDesc:
      "Links e recursos favoritos do Paxá: ferramentas, documentação, componentes e referências úteis para quem desenvolve para a web.",
    noBookmarksFound: "Nenhum favorito encontrado",
    noBookmarksFor: "para",
    seeAllBookmarks: "Ver todos os favoritos →",
    totalBookmarks: "Total de favoritos:",
  },
  contact: {
    title: "Contato",
    metaTitle: "Contato - Paxá",
    metaDesc:
      "Entre em contato comigo para discutir projetos, colaborações ou apenas para trocar uma ideia sobre desenvolvimento web.",
    description:
      "Estou sempre aberto para novas jornadas. Seja para um projeto, colaboração ou apenas para trocar ideias sobre o universo do desenvolvimento web.",
    formTitle: "Envie uma Mensagem",
    formDesc: "Tem um projeto em mente? Vamos conversar!",
    nameLabel: "Nome",
    emailLabel: "E-mail",
    subjectLabel: "Assunto",
    messageLabel: "Mensagem",
    submitButton: "Enviar Mensagem",
    sendingButton: "Enviando...",
  },
  toc: {
    title: "Índice",
  },
  footer: {
    taglines: [
      "Onde o código encontra o deserto digital",
      "Atravessando as dunas da web desde 1997",
      "Cada linha de código conta uma história",
      "Um oásis de Linux, servidores e café",
      "Domando tempestades de servidores",
      "Miragens não passam no code review",
    ],
  },
};

export default pt;
export type { Dictionary };
