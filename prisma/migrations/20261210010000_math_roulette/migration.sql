CREATE TYPE "RouletteOperation" AS ENUM ('ADD', 'SUBTRACT', 'MULTIPLY', 'DIVIDE');
CREATE TYPE "RouletteOutcome" AS ENUM ('CORRECT', 'INCORRECT', 'TIMEOUT');

CREATE TABLE "RouletteMatch" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "classId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    CONSTRAINT "RouletteMatch_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RouletteRound" (
    "matchId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "operation" "RouletteOperation" NOT NULL,
    "leftOperand" INTEGER NOT NULL,
    "rightOperand" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3),
    "outcome" "RouletteOutcome",
    "answer" INTEGER,
    "elapsedMs" INTEGER,
    CONSTRAINT "RouletteRound_pkey" PRIMARY KEY ("matchId", "position")
);

CREATE INDEX "RouletteMatch_studentId_createdAt_idx" ON "RouletteMatch"("studentId", "createdAt");
CREATE INDEX "RouletteMatch_classId_completedAt_idx" ON "RouletteMatch"("classId", "completedAt");
ALTER TABLE "RouletteMatch" ADD CONSTRAINT "RouletteMatch_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RouletteMatch" ADD CONSTRAINT "RouletteMatch_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RouletteRound" ADD CONSTRAINT "RouletteRound_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "RouletteMatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
