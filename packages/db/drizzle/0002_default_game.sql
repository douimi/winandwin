-- Game served on the merchant's main URL (/slug). Safe to re-run.
ALTER TABLE "merchants" ADD COLUMN IF NOT EXISTS "default_game_id" text REFERENCES "games"("id") ON DELETE SET NULL;--> statement-breakpoint
-- Keep existing links on the merchant's latest active game.
UPDATE "merchants" m SET "default_game_id" = (
  SELECT g."id" FROM "games" g
  WHERE g."merchant_id" = m."id" AND g."status" = 'active'
  ORDER BY g."created_at" DESC LIMIT 1
) WHERE m."default_game_id" IS NULL;
