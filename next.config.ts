import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // Always render metadata inside <head>. By default it is streamed into <body>
  // for browsers, and that HTML is then cached and served to link-preview
  // crawlers, which only read Open Graph tags from <head>.
  htmlLimitedBots: /.*/,
};

export default nextConfig;
