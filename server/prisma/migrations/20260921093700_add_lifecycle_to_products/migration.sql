-- CreateEnum
CREATE TYPE "ProductLifecycle" AS ENUM ('DRAFT', 'LIVE', 'RETIRED');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "lifecycle" "ProductLifecycle" NOT NULL DEFAULT 'DRAFT';

