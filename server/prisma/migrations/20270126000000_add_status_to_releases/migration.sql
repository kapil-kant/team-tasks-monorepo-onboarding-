-- CreateEnum
CREATE TYPE "ReleaseStatus" AS ENUM ('PLANNED', 'SHIPPED', 'ROLLED_BACK');

-- AlterTable
ALTER TABLE "Release" ADD COLUMN     "status" "ReleaseStatus" NOT NULL DEFAULT 'PLANNED';

