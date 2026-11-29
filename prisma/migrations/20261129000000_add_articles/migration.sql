-- CreateTable
CREATE TABLE "Article" (
    "id" TEXT NOT NULL,
    "gotTheRefId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "metaDescription" TEXT,
    "language" TEXT NOT NULL DEFAULT 'fr-FR',
    "category" TEXT,
    "subcategory" TEXT,
    "authorName" TEXT,
    "authorBio" TEXT,
    "authorPhotoUrl" TEXT,
    "faq" JSONB NOT NULL DEFAULT '[]',
    "ctaUrl" TEXT,
    "featuredImageUrl" TEXT,
    "featuredImageAlt" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "revision" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebhookDelivery" (
    "key" TEXT NOT NULL,
    "status" INTEGER NOT NULL,
    "response" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebhookDelivery_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "Article_gotTheRefId_key" ON "Article"("gotTheRefId");

-- CreateIndex
CREATE UNIQUE INDEX "Article_slug_key" ON "Article"("slug");
