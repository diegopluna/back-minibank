-- DropIndex
DROP INDEX "bank_accounts_customerId_key";

-- CreateIndex
CREATE UNIQUE INDEX "user_cpf_key" ON "user"("cpf");

-- RenameTable
ALTER TABLE "BankTransfer" RENAME TO "bank_transfers";

-- AlterTable
ALTER TABLE "bank_transfers"
ADD COLUMN "amount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- RenameConstraint
ALTER TABLE "bank_transfers" RENAME CONSTRAINT "BankTransfer_pkey" TO "bank_transfers_pkey";

-- RenameForeignKey
ALTER TABLE "bank_transfers" RENAME CONSTRAINT "BankTransfer_fromAccountId_fkey" TO "bank_transfers_fromAccountId_fkey";

-- RenameForeignKey
ALTER TABLE "bank_transfers" RENAME CONSTRAINT "BankTransfer_toAccountId_fkey" TO "bank_transfers_toAccountId_fkey";

-- AlterTable
ALTER TABLE "bank_transfers" ALTER COLUMN "amount" DROP DEFAULT;
