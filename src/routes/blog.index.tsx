import { createFileRoute, Link } from "@tanstack/react-router";
import { BLOG_POSTS } from "@/lib/blog-posts";

const TITLE = "Patterra Blog — Knitting Tips, Tutorials & Pattern Design";
const DESCRIPTION =
  "Knitting tutorials, pattern-design tips, and guides for chart makers — from counting rows to grading patterns across sizes.";
const URL = "https://patterra.app/blog";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <nav className="mb-10 text-sm">
          <Link to="/" className="text-primary hover:underline">
            ← Patterra
          </Link>
        </nav>

        <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">
          The Patterra Blog
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Knitting tutorials, pattern-design tips, and guides for chart makers.
        </p>

        <ul className="mt-12 space-y-8">
          {BLOG_POSTS.map((post) => (
            <li key={post.slug} className="border-b border-border pb-8 last:border-0">
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group block"
              >
                <h2 className="font-serif text-2xl font-semibold group-hover:text-primary">
                  {post.title}
                </h2>
                <p className="mt-2 text-muted-foreground">{post.description}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {new Date(post.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                  {" · "}
                  {post.readingMinutes} min read
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
