-- Preserve historical payment references while making purchases provider-neutral.
CREATE TYPE "PaymentProvider" AS ENUM ('STRIPE', 'PAYSTACK');

ALTER TABLE "Purchase"
  ADD COLUMN "paymentProvider" "PaymentProvider",
  ADD COLUMN "paymentReference" TEXT;

UPDATE "Purchase"
SET
  "paymentProvider" = 'STRIPE',
  "paymentReference" = "stripeSessionId"
WHERE "stripeSessionId" IS NOT NULL;

DROP INDEX "Purchase_stripeSessionId_key";

ALTER TABLE "Purchase" DROP COLUMN "stripeSessionId";

CREATE UNIQUE INDEX "Purchase_paymentProvider_paymentReference_key"
  ON "Purchase"("paymentProvider", "paymentReference");
