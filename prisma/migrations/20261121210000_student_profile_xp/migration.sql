ALTER TABLE "User" ADD COLUMN "avatar" JSONB;

CREATE TABLE "XpEvent" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "activityId" UUID,
    "sourceKey" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "XpEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "XpEvent_sourceKey_key" ON "XpEvent"("sourceKey");
CREATE INDEX "XpEvent_studentId_createdAt_idx" ON "XpEvent"("studentId", "createdAt");
ALTER TABLE "XpEvent" ADD CONSTRAINT "XpEvent_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
