import React from "react";
import { BlogPostPage } from "@/components/blog/blog-post-page";
import { buildPageMetadata, SITE_PAGES } from "@/lib/seo";

const path = "/premier-league-on-sky-glass-iptv/";
const page = SITE_PAGES.find((p) => p.path === path)!;

export const metadata = buildPageMetadata({
  title: page.title,
  description: page.description,
  path: page.path,
  absoluteTitle: true,
});

export default function PremierLeagueOnSkyGlassIptvPage() {
  return (
    <BlogPostPage
      slug="premier-league-on-sky-glass-iptv"
      breadcrumbs={page.breadcrumbs}
    />
  );
}
