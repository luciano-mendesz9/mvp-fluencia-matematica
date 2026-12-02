ALTER TABLE "ActivitySubmission" ADD COLUMN "clientAttemptId" UUID;
ALTER TABLE "ActivitySubmission" ADD COLUMN "gameResult" JSONB;
CREATE UNIQUE INDEX "ActivitySubmission_clientAttemptId_key" ON "ActivitySubmission"("clientAttemptId");
