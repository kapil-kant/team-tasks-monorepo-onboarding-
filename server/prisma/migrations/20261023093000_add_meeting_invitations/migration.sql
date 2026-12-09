-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'MEETING_INVITED';
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'MEETING_UPDATED';

-- CreateEnum
CREATE TYPE "RsvpAnswer" AS ENUM ('YES', 'NO', 'MAYBE');

-- AlterTable
ALTER TABLE "Meeting" ADD COLUMN "durationMinutes" INTEGER NOT NULL DEFAULT 60;

-- CreateTable
CREATE TABLE "MeetingInvitation" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "answer" "RsvpAnswer",
    "answeredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MeetingInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MeetingInvitation_meetingId_userId_key" ON "MeetingInvitation"("meetingId", "userId");

-- CreateIndex
CREATE INDEX "MeetingInvitation_userId_idx" ON "MeetingInvitation"("userId");

-- AddForeignKey
ALTER TABLE "MeetingInvitation" ADD CONSTRAINT "MeetingInvitation_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MeetingInvitation" ADD CONSTRAINT "MeetingInvitation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
