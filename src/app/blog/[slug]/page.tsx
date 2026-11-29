import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogFooter, BlogHeader } from "@/components/bourbon/BlogChrome";
import { SITE_URL, excerpt, formatDate, getPost } from "@/lib/blog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: { absolute: post.title },
    description: excerpt(post),
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: excerpt(post),
      ...(post.imageUrl ? { images: [{ url: post.imageUrl }] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const url = `${SITE_URL}/blog/${post.slug}`;
  const author = post.authorName
    ? { "@type": "Person", name: post.authorName }
    : { "@type": "Organization", name: "Bourbon Academy" };

  const blogPosting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: excerpt(post),
    ...(post.imageUrl ? { image: post.imageUrl } : {}),
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: post.language,
    author,
    publisher: { "@type": "Organization", name: "Bourbon Academy" },
    mainEntityOfPage: url,
  };

  const faqPage =
    post.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faq.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  return (
    <>
      <BlogHeader />
      <main className="bg-[var(--background-center)] px-4 py-10 md:px-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPosting) }}
        />
        {faqPage && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }}
          />
        )}
        <article lang={post.language} className="max-w-3xl mx-auto space-y-6">
          <header className="space-y-3">
            <h1 className="text-3xl md:text-5xl font-medium tracking-[-1.8px] text-text-primary">
              {post.title}
            </h1>
            <p className="text-sm text-text-muted">
              <time dateTime={post.publishedAt.toISOString()}>
                {formatDate(post.publishedAt)}
              </time>{" "}
              · {post.authorName ?? "Bourbon Academy"}
            </p>
          </header>
          {post.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.imageUrl}
              alt={post.imageAlt ?? ""}
              className="w-full aspect-video object-cover rounded-3xl"
              fetchPriority="high"
            />
          )}
          <div dangerouslySetInnerHTML={{ __html: post.html }} />
        </article>
      </main>
      <BlogFooter />
    </>
  );
}
