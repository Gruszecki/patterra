import type * as React from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPost, type BlogPost } from "@/lib/blog-posts";
import { HowToCountRowsInKnitting } from "@/content/blog/how-to-count-rows-in-knitting";
import { BestKnittingApps2026 } from "@/content/blog/best-knitting-apps-2026";

const POST_COMPONENTS: Record<string, () => React.ReactElement> = {
  "how-to-count-rows-in-knitting": HowToCountRowsInKnitting,
  "best-knitting-apps-2026": BestKnittingApps2026,
};

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ params, loaderData }) => {
    const post = loaderData as BlogPost | undefined;
    if (!post) return {};
    const url = `https://patterra.app/blog/${params.slug}`;
    return {
      meta: [
        { title: `${post.title} | Patterra` },
        { name: "description", content: post.description },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "article:published_time", content: post.date },
        { name: "twitter:title", content: post.title },
        { name: "twitter:description", content: post.description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            author: { "@type": "Organization", name: "Patterra" },
            publisher: {
              "@type": "Organization",
              name: "Patterra",
              logo: {
                "@type": "ImageObject",
                url: "https://patterra.app/favicon.ico",
              },
            },
            mainEntityOfPage: url,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Blog",
                item: "https://patterra.app/blog",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: post.title,
                item: url,
              },
            ],
          }),
        },
      ],
    };
  },
  component: BlogPostPage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-6 py-16 text-center">
      <h1 className="font-serif text-3xl font-semibold">Post not found</h1>
      <Link to="/blog" className="mt-4 inline-block text-primary hover:underline">
        ← Back to the blog
      </Link>
    </main>
  ),
});

function BlogPostPage() {
  const post = Route.useLoaderData();
  const Content = POST_COMPONENTS[post.slug];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <article className="mx-auto max-w-3xl px-6 py-16">
        <nav className="mb-10 text-sm">
          <Link to="/blog" className="text-primary hover:underline">
            ← All posts
          </Link>
        </nav>

        <header>
          <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {new Date(post.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            {" · "}
            {post.readingMinutes} min read
          </p>
        </header>

        <div className="prose-patterra mt-10">{Content ? <Content /> : null}</div>

        <aside className="mt-16 rounded-lg border border-border bg-muted/30 p-6">
          <h2 className="font-serif text-xl font-semibold">Designing your own pattern?</h2>
          <p className="mt-2 text-muted-foreground">
            Patterra is a free knitting chart maker that runs in your browser. Draw,
            color, grade across sizes, and export to PDF.
          </p>
          <Link
            to="/knitting-chart-maker"
            className="mt-4 inline-block rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Try the chart maker →
          </Link>
        </aside>
      </article>
    </main>
  );
}
