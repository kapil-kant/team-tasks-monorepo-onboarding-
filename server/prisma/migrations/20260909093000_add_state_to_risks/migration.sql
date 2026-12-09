-- CreateEnum
CREATE TYPE "RiskState" AS ENUM ('OPEN', 'MITIGATED', 'CLOSED');

-- AlterTable
ALTER TABLE "Risk" ADD COLUMN     "state" "RiskState" NOT NULL DEFAULT 'OPEN';

