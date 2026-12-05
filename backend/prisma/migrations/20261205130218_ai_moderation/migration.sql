-- CreateEnum
CREATE TYPE "AiCategory" AS ENUM ('funny', 'nostalgic', 'wholesome', 'other');

-- AlterEnum
ALTER TYPE "EntryStatus" ADD VALUE 'pending_review';

-- AlterTable
ALTER TABLE "entries" ADD COLUMN     "ai_caption" VARCHAR(120),
ADD COLUMN     "ai_category" "AiCategory";
