CREATE TABLE "VidaStageCompletion" (
  "studentId" UUID NOT NULL,
  "stageId" TEXT NOT NULL,
  "character" TEXT NOT NULL,
  "answers" JSONB NOT NULL,
  "correctCount" INTEGER NOT NULL,
  "totalMs" INTEGER NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VidaStageCompletion_pkey" PRIMARY KEY ("studentId","stageId")
);
CREATE INDEX "VidaStageCompletion_stageId_completedAt_idx" ON "VidaStageCompletion"("stageId","completedAt");
ALTER TABLE "VidaStageCompletion" ADD CONSTRAINT "VidaStageCompletion_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
