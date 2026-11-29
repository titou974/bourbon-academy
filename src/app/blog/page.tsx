import type { Metadata } from "next";
import Link from "next/link";
import { BlogFooter, BlogHeader } from "@/components/bourbon/BlogChrome";
import { excerpt, formatDate, getAllPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Blog | Bourbon Academy" },
  description:
    "Les articles de Bourbon Academy sur les études supérieures en Espagne.",
  alternates: { canonical: "/blog" },
  robots: { index: true, follow: true },
};

export default async function BlogIndex() {
  const posts = await getAllPosts();

  return (
    <>
      <BlogHeader />
      <main className="bg-[var(--background-center)] px-4 py-10 md:px-6">
        <div className="max-w-3xl mx-auto space-y-10">
          <header className="space-y-4">
            <p className="text-sm text-text-muted">
              <Link href="/" className="hover:opacity-60 transition-opacity">
                Accueil
              </Link>{" "}
              › Blog
            </p>
            <h1 className="text-3xl md:text-5xl font-medium tracking-[-1.8px] text-text-primary">
              Blog
            </h1>
          </header>

          {posts.length === 0 ? (
            <p className="text-foreground">Aucun article pour le moment.</p>
          ) : (
            <ul className="space-y-4 list-none m-0 p-0">
              {posts.map((p) => (
                <li
                  key={p.slug}
                  className="border border-border rounded-3xl bg-card p-5 space-y-2"
                >
                  <p className="text-sm text-text-muted">
                    <time dateTime={p.publishedAt.toISOString()}>
                      {formatDate(p.publishedAt)}
                    </time>
                    {p.category ? ` · ${p.category}` : ""}
                  </p>
                  <h2 className="text-xl md:text-2xl font-medium text-text-primary">
                    <Link href={`/blog/${p.slug}`} className="hover:underline">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="text-foreground">{excerpt(p)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <BlogFooter />
    </>
  );
}
