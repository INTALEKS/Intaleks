CREATE TABLE "calculator_drafts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calculator_drafts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "calculator_drafts_user_id_key" ON "calculator_drafts"("user_id");

ALTER TABLE "calculator_drafts"
ADD CONSTRAINT "calculator_drafts_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
