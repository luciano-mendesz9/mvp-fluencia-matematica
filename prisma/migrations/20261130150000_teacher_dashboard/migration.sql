CREATE TABLE "TeacherDashboardPreference" (
    "teacherId" UUID NOT NULL,
    "selectedClassId" UUID,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TeacherDashboardPreference_pkey" PRIMARY KEY ("teacherId")
);

CREATE TABLE "TeacherDashboardGoal" (
    "teacherId" UUID NOT NULL,
    "classId" UUID NOT NULL,
    "accuracyTarget" INTEGER NOT NULL DEFAULT 75,
    "participationTarget" INTEGER NOT NULL DEFAULT 80,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TeacherDashboardGoal_pkey" PRIMARY KEY ("teacherId","classId")
);

ALTER TABLE "TeacherDashboardPreference" ADD CONSTRAINT "TeacherDashboardPreference_teacherId_fkey"
  FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeacherDashboardGoal" ADD CONSTRAINT "TeacherDashboardGoal_teacherId_fkey"
  FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeacherDashboardGoal" ADD CONSTRAINT "TeacherDashboardGoal_classId_fkey"
  FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TeacherDashboardGoal" ADD CONSTRAINT "TeacherDashboardGoal_accuracyTarget_check"
  CHECK ("accuracyTarget" BETWEEN 0 AND 100);
ALTER TABLE "TeacherDashboardGoal" ADD CONSTRAINT "TeacherDashboardGoal_participationTarget_check"
  CHECK ("participationTarget" BETWEEN 0 AND 100);
