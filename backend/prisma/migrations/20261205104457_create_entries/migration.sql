-- CreateEnum
CREATE TYPE "EntryStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "ContactType" AS ENUM ('email', 'phone');

-- CreateEnum
CREATE TYPE "AiStatus" AS ENUM ('pending', 'completed', 'failed');

-- CreateEnum
CREATE TYPE "AiDecision" AS ENUM ('approve', 'reject', 'review');

-- CreateTable
CREATE TABLE "entries" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "full_name" VARCHAR(60) NOT NULL,
    "city" VARCHAR(50) NOT NULL,
    "contact" VARCHAR(254) NOT NULL,
    "contact_type" "ContactType" NOT NULL,
    "story" VARCHAR(300) NOT NULL,
    "consent" BOOLEAN NOT NULL,
    "consent_at" TIMESTAMP(3) NOT NULL,
    "status" "EntryStatus" NOT NULL DEFAULT 'pending',
    "ai_status" "AiStatus" NOT NULL DEFAULT 'pending',
    "ai_decision" "AiDecision",
    "ai_score" SMALLINT,
    "ai_reason" VARCHAR(500),
    "ai_model" VARCHAR(100),
    "ai_reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entries_slug_key" ON "entries"("slug");

-- CreateIndex
CREATE INDEX "entries_status_created_at_idx" ON "entries"("status", "created_at");
