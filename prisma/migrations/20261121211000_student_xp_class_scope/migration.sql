ALTER TABLE "XpEvent" ADD COLUMN "classId" UUID NOT NULL;
CREATE INDEX "XpEvent_classId_studentId_idx" ON "XpEvent"("classId", "studentId");
ALTER TABLE "XpEvent" ADD CONSTRAINT "XpEvent_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
