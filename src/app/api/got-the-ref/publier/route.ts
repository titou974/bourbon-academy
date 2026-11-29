import { createPublicKey, verify } from "crypto";
import type { Prisma } from "../../../../../prisma/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAXzvm+uAPBUDnRqogc/upJ5ycFYkwQ5sQf98MOYl6Pz8=
-----END PUBLIC KEY-----`;
const GATE_ID = "69cdf6b48b1a480bd8c59e8b59294bd5";
const HOSTS = ["bourbon-academy.com", "www.bourbon-academy.com"];
const SITE_URL = "https://bourbon-academy.com";
const VERSION = 2;

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function unauthorized(): Response {
  return new Response("Unauthorized", { status: 401 });
}

function signatureValid(req: Request, raw: Buffer): boolean {
  const ts = req.headers.get("x-got-the-ref-timestamp");
  const sigHeader = req.headers.get("x-got-the-ref-signature");
  if (!ts || !sigHeader || !/^\d+$/.test(ts)) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  if (!sigHeader.startsWith("ed25519=")) return false;
  const sig = Buffer.from(sigHeader.slice("ed25519=".length), "base64");
  if (sig.length !== 64) return false;
  try {
    const key = createPublicKey(PUBLIC_KEY);
    return HOSTS.some((host) =>
      verify(
        null,
        Buffer.concat([Buffer.from(`${ts}.${GATE_ID}.${host}.`), raw]),
        key,
        sig,
      ),
    );
  } catch {
    return false;
  }
}

function slugify(s: string): string {
  return (
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100) || "article"
  );
}

async function freeSlug(base: string): Promise<string> {
  let candidate = base;
  let n = 1;
  while (await prisma.article.findUnique({ where: { slug: candidate } })) {
    n++;
    candidate = `${base}-${n}`;
  }
  return candidate;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

function date(v: unknown, fallback: Date): Date {
  if (typeof v !== "string") return fallback;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

type Body = {
  event?: string;
  article?: Record<string, unknown>;
};

async function remember(key: string | null, status: number, body: unknown) {
  if (!key) return;
  try {
    await prisma.webhookDelivery.upsert({
      where: { key },
      create: { key, status, response: body as Prisma.InputJsonValue },
      update: {},
    });
  } catch {
    // la réponse reste valable même si la mémorisation échoue
  }
}

export async function POST(req: Request): Promise<Response> {
  const raw = Buffer.from(await req.arrayBuffer());
  if (!signatureValid(req, raw)) return unauthorized();

  const idemKey = req.headers.get("idempotency-key");
  if (idemKey) {
    try {
      const prev = await prisma.webhookDelivery.findUnique({
        where: { key: idemKey },
      });
      if (prev) return json(prev.status, prev.response);
    } catch {
      // on poursuit : l'association article.id protège des doublons
    }
  }

  let body: Body;
  try {
    body = JSON.parse(raw.toString("utf8")) as Body;
  } catch {
    return json(400, { error: "invalid_json" });
  }
  if (!body || typeof body !== "object") {
    return json(400, { error: "invalid_body" });
  }

  if (body.event === "webhook.test") {
    return json(200, {
      got_the_ref_webhook_version: VERSION,
      capabilities: ["article.published", "article.updated"],
    });
  }

  if (body.event !== "article.published" && body.event !== "article.updated") {
    return json(400, { error: "unknown_event" });
  }

  const a = body.article;
  const gotId = a ? str(a.id) : null;
  const title = a ? str(a.title) : null;
  const content = a ? str(a.content) : null;
  if (!a || !gotId || !title || !content) {
    return json(400, { error: "missing_fields" });
  }

  const revHeader = Number(req.headers.get("x-got-the-ref-article-revision"));
  const revision = Number.isFinite(revHeader) ? revHeader : 0;

  try {
    const existing = await prisma.article.findUnique({
      where: { gotTheRefId: gotId },
    });

    if (body.event === "article.updated" && !existing) {
      return json(404, { error: "article_not_found" });
    }

    const now = new Date();
    const author =
      a.author && typeof a.author === "object"
        ? (a.author as Record<string, unknown>)
        : null;
    const cta =
      a.cta && typeof a.cta === "object"
        ? (a.cta as Record<string, unknown>)
        : null;
    const featured =
      a.featured_image && typeof a.featured_image === "object"
        ? (a.featured_image as Record<string, unknown>)
        : null;

    const data = {
      title,
      content,
      metaDescription: str(a.meta_description),
      language: str(a.language) ?? "fr-FR",
      category: str(a.category),
      subcategory: str(a.subcategory),
      authorName: author ? str(author.name) : null,
      authorBio: author ? str(author.bio) : null,
      authorPhotoUrl: author ? str(author.photo_url) : null,
      faq: (Array.isArray(a.faq) ? a.faq : []) as Prisma.InputJsonValue,
      ctaUrl: cta ? str(cta.url) : null,
      featuredImageUrl: featured ? str(featured.url) : null,
      featuredImageAlt: featured ? str(featured.alt) : null,
      updatedAt: date(a.updated_at, now),
      revision: BigInt(Math.trunc(revision)),
    };

    if (existing) {
      if (revision < Number(existing.revision)) {
        if (body.event === "article.updated") {
          return json(409, { error: "stale_revision" });
        }
      } else {
        await prisma.article.update({ where: { id: existing.id }, data });
      }
      const resp = {
        got_the_ref_webhook_version: VERSION,
        status: body.event === "article.updated" ? "updated" : "published",
        article_url: `${SITE_URL}/blog/${existing.slug}`,
        id: existing.id,
      };
      await remember(idemKey, 200, resp);
      return json(200, resp);
    }

    const slug = await freeSlug(slugify(str(a.slug) ?? title));
    const created = await prisma.article.create({
      data: {
        ...data,
        gotTheRefId: gotId,
        slug,
        publishedAt: date(a.published_at, now),
      },
    });
    const resp = {
      got_the_ref_webhook_version: VERSION,
      status: "published",
      article_url: `${SITE_URL}/blog/${created.slug}`,
      id: created.id,
    };
    await remember(idemKey, 201, resp);
    return json(201, resp);
  } catch {
    return json(500, { error: "storage_error" });
  }
}
