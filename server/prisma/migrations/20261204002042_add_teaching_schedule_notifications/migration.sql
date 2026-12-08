-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "TeachingSchedule" (
    "id" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "instructions" TEXT,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'SCHEDULED',
    "teacherId" TEXT NOT NULL,
    "gradeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeachingSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeacherNotification" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "pushSent" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "pushSentAt" TIMESTAMP(3),
    "teacherId" TEXT NOT NULL,
    "scheduleId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeacherNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TeachingSchedule_teacherId_idx" ON "TeachingSchedule"("teacherId");

-- CreateIndex
CREATE INDEX "TeachingSchedule_gradeId_idx" ON "TeachingSchedule"("gradeId");

-- CreateIndex
CREATE INDEX "TeachingSchedule_date_idx" ON "TeachingSchedule"("date");

-- CreateIndex
CREATE INDEX "TeachingSchedule_status_idx" ON "TeachingSchedule"("status");

-- CreateIndex
CREATE INDEX "TeacherNotification_teacherId_idx" ON "TeacherNotification"("teacherId");

-- CreateIndex
CREATE INDEX "TeacherNotification_scheduleId_idx" ON "TeacherNotification"("scheduleId");

-- CreateIndex
CREATE INDEX "TeacherNotification_isRead_idx" ON "TeacherNotification"("isRead");

-- CreateIndex
CREATE INDEX "TeacherNotification_createdAt_idx" ON "TeacherNotification"("createdAt");

-- AddForeignKey
ALTER TABLE "TeachingSchedule" ADD CONSTRAINT "TeachingSchedule_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeachingSchedule" ADD CONSTRAINT "TeachingSchedule_gradeId_fkey" FOREIGN KEY ("gradeId") REFERENCES "Grade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeacherNotification" ADD CONSTRAINT "TeacherNotification_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeacherNotification" ADD CONSTRAINT "TeacherNotification_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "TeachingSchedule"("id") ON DELETE SET NULL ON UPDATE CASCADE;
