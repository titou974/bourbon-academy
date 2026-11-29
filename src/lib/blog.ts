import { promises as fs } from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { parseFrontmatter, renderMarkdown } from "@/lib/markdown";

export const SITE_URL = "https://bourbon-academy.com";
export const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type Post = {
  slug: string;
  title: string;
  description: string | null;
  html: string;
  publishedAt: Date;
  updatedAt: Date;
  language: string;
  category: string | null;
  authorName: string | null;
  authorBio: string | null;
  authorPhotoUrl: string | null;
  faq: { question: string; answer: string }[];
  imageUrl: string | null;
  imageAlt: string | null;
};

function toDate(v: string | undefined, fallback: Date): Date {
  if (!v) return fallback;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

async function fromFiles(): Promise<Post[]> {
  let names: string[] = [];
  try {
    names = await fs.readdir(BLOG_DIR);
  } catch {
    return [];
  }
  const posts: Post[] = [];
  for (const name of names) {
    if (!/\.(md|markdown)$/i.test(name)) continue;
    try {
      const raw = await fs.readFile(path.join(BLOG_DIR, name), "utf8");
      const { data, body } = parseFrontmatter(raw);
      if (!data.title || data.draft === "true") continue;
      const published = toDate(data.date, new Date(0));
      posts.push({
        slug: name.replace(/\.(md|markdown)$/i, ""),
        title: data.title,
        description: data.description || null,
        html: renderMarkdown(body),
        publishedAt: published,
        updatedAt: toDate(data.updated, published),
        language: data.language || "fr-FR",
        category: data.category || null,
        authorName: data.author || null,
        authorBio: null,
        authorPhotoUrl: null,
        faq: [],
        imageUrl: data.image || null,
        imageAlt: data.imageAlt || null,
      });
    } catch {
      continue;
    }
  }
  return posts;
}

async function fromDb(): Promise<Post[]> {
  try {
    const rows = await prisma.article.findMany({
      orderBy: { publishedAt: "desc" },
    });
    return rows.map((r) => ({
      slug: r.slug,
      title: r.title,
      description: r.metaDescription,
      html: r.content,
      publishedAt: r.publishedAt,
      updatedAt: r.updatedAt,
      language: r.language,
      category: r.category,
      authorName: r.authorName,
      authorBio: r.authorBio,
      authorPhotoUrl: r.authorPhotoUrl,
      faq: Array.isArray(r.faq)
        ? (r.faq as unknown as { question: string; answer: string }[])
        : [],
      imageUrl: r.featuredImageUrl,
      imageAlt: r.featuredImageAlt,
    }));
  } catch {
    return [];
  }
}

/** Articles du stockage ET du dossier content/blog, du plus récent au plus ancien. */
export async function getAllPosts(): Promise<Post[]> {
  const [db, files] = await Promise.all([fromDb(), fromFiles()]);
  const seen = new Set(db.map((p) => p.slug));
  const all = [...db, ...files.filter((p) => !seen.has(p.slug))];
  return all.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

export async function getPost(slug: string): Promise<Post | null> {
  const all = await getAllPosts();
  return all.find((p) => p.slug === slug) ?? null;
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function excerpt(p: Post): string {
  if (p.description) return p.description;
  const text = p.html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 155 ? text.slice(0, 155).trimEnd() : text;
}
