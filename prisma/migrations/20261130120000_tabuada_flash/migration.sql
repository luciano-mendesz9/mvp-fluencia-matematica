ALTER TABLE "Activity" ADD COLUMN "flashConfig" JSONB;
ALTER TABLE "Activity" ADD COLUMN "archivedAt" TIMESTAMP(3);
ALTER TABLE "ActivityQuestion" ADD COLUMN "flashData" JSONB;
ALTER TABLE "ActivityAnswer" ADD COLUMN "elapsedMs" INTEGER;
ALTER TABLE "ActivityAnswer" ADD COLUMN "attempts" INTEGER;
ALTER TABLE "ActivityAnswer" ADD COLUMN "responseMode" TEXT;
ALTER TABLE "ActivityAnswer" ADD COLUMN "promptFormat" TEXT;
ALTER TABLE "ActivityAnswer" ADD COLUMN "isCorrect" BOOLEAN;
CREATE INDEX "Activity_archivedAt_idx" ON "Activity"("archivedAt");
