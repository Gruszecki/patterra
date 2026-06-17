export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  readingMinutes: number;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "best-knitting-apps-2026",
    title: "Best Knitting Apps in 2026 (Designers, Trackers & Stash)",
    description:
      "The best knitting apps in 2026 for designing charts, tracking rows, and managing your yarn stash — with honest tradeoffs for each.",
    date: "2026-06-17",
    readingMinutes: 5,
  },
  {
    slug: "how-to-count-rows-in-knitting",
    title: "How to Count Rows in Knitting (5 Easy Methods)",
    description:
      "Five reliable ways to count rows in knitting — by eye, with markers, with a row counter, in colorwork, and in lace. Plus the tricks experienced knitters actually use.",
    date: "2026-06-17",
    readingMinutes: 6,
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
