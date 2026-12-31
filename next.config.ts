import { execSync } from "node:child_process";
import type { NextConfig } from "next";
import { version } from "./package.json";

/** Version and commit, e.g. "0.1.3 · c29c07a"; only the version without git */
function buildLabel() {
  try {
    const commit = execSync("git rev-parse --short=7 HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    });
    return `${version} · ${commit.toString().trim()}`;
  } catch {
    return version;
  }
}

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // Always render metadata inside <head>. By default it is streamed into <body>
  // for browsers, and that HTML is then cached and served to link-preview
  // crawlers, which only read Open Graph tags from <head>.
  htmlLimitedBots: /.*/,
  // Shown in the corner of every page (src/app/[locale]/layout.tsx)
  env: { BUILD_LABEL: buildLabel(), BUILD_TIME: new Date().toISOString() },
};

export default nextConfig;
