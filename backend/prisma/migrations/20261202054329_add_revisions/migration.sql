-- AlterTable
ALTER TABLE "Problem" ADD COLUMN     "lastRevisedAt" TIMESTAMP(3),
ADD COLUMN     "nextReviewAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "Revision" (
    "id" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL,
    "notes" TEXT,
    "revisedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Revision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Revision_problemId_revisedAt_idx" ON "Revision"("problemId", "revisedAt");

-- CreateIndex
CREATE INDEX "Revision_userId_revisedAt_idx" ON "Revision"("userId", "revisedAt");

-- CreateIndex
CREATE INDEX "Problem_userId_nextReviewAt_idx" ON "Problem"("userId", "nextReviewAt");

-- AddForeignKey
ALTER TABLE "Revision" ADD CONSTRAINT "Revision_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Revision" ADD CONSTRAINT "Revision_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
