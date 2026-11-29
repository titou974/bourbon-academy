import Link from "next/link";
import { getAllPosts } from "@/lib/blog";

export async function LatestArticles() {
  const posts = (await getAllPosts()).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section className="px-4 py-10 md:px-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <h2 className="text-2xl md:text-3xl font-medium tracking-[-1px] text-text-primary">
          Derniers articles
        </h2>
        <ul className="list-none m-0 p-0 space-y-2">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/blog/${p.slug}`}
                className="underline underline-offset-4 text-foreground"
              >
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" className="inline-block font-medium">
          Tous les articles
        </Link>
      </div>
    </section>
  );
}
