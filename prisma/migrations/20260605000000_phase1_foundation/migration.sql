-- Align Phase 1 schema with the project specification.
ALTER TABLE "Course"
  ALTER COLUMN "price" TYPE DECIMAL(10, 2)
  USING "price"::DECIMAL(10, 2);

ALTER TABLE "Purchase" ADD COLUMN "stripeSessionId" TEXT;

CREATE UNIQUE INDEX "Purchase_stripeSessionId_key" ON "Purchase"("stripeSessionId");

CREATE TABLE "Progress" (
  "userId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "completed" BOOLEAN NOT NULL DEFAULT false,

  CONSTRAINT "Progress_pkey" PRIMARY KEY ("userId", "lessonId")
);

ALTER TABLE "Progress" ADD CONSTRAINT "Progress_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Progress" ADD CONSTRAINT "Progress_lessonId_fkey"
  FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
