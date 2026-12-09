-- CreateEnum
CREATE TYPE "DecisionStatus" AS ENUM ('PROPOSED', 'ACCEPTED', 'SUPERSEDED');

-- AlterTable
ALTER TABLE "Decision" ADD COLUMN     "status" "DecisionStatus" NOT NULL DEFAULT 'PROPOSED';

