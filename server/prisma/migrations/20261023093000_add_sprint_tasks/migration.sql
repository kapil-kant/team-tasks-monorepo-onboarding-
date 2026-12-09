-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "sprintId" TEXT;

-- CreateIndex
CREATE INDEX "Task_sprintId_idx" ON "Task"("sprintId");

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_sprintId_fkey" FOREIGN KEY ("sprintId") REFERENCES "Sprint"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateIndex
-- At most one ACTIVE sprint per project.
CREATE UNIQUE INDEX "Sprint_projectId_active_key" ON "Sprint"("projectId") WHERE "status" = 'ACTIVE';
