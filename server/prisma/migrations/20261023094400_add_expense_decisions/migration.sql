-- CreateEnum
CREATE TYPE "ExpenseDecisionOutcome" AS ENUM ('APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "ExpenseDecision" (
    "id" TEXT NOT NULL,
    "expenseId" TEXT NOT NULL,
    "decidedById" TEXT NOT NULL,
    "outcome" "ExpenseDecisionOutcome" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExpenseDecision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExpenseDecision_expenseId_idx" ON "ExpenseDecision"("expenseId");

-- AddForeignKey
ALTER TABLE "ExpenseDecision" ADD CONSTRAINT "ExpenseDecision_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "Expense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpenseDecision" ADD CONSTRAINT "ExpenseDecision_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
