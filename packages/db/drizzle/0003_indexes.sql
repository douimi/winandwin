-- Indexes for the lookups, lists and counts of the API. Safe to re-run.
-- Unlike CREATE INDEX CONCURRENTLY these run inside a transaction: writes to a
-- table wait while its index is built (milliseconds at the current size).

-- Monthly limit check on every spin, dashboard and admin stats per merchant
CREATE INDEX IF NOT EXISTS "game_plays_merchant_id_played_at_idx" ON "game_plays" USING btree ("merchant_id","played_at");--> statement-breakpoint
-- Cooldown, wins per period, completed actions and history of one player
CREATE INDEX IF NOT EXISTS "game_plays_player_id_played_at_idx" ON "game_plays" USING btree ("player_id","played_at");--> statement-breakpoint
-- Today's wins per prize (daily caps); deleting a game
CREATE INDEX IF NOT EXISTS "game_plays_game_id_played_at_idx" ON "game_plays" USING btree ("game_id","played_at");--> statement-breakpoint
-- Player of a device (every spin); merchant's player list and counts.
-- last_seen_at is left out on purpose: it changes on every spin.
CREATE INDEX IF NOT EXISTS "players_merchant_id_fingerprint_id_idx" ON "players" USING btree ("merchant_id","fingerprint_id");--> statement-breakpoint
-- Merchant's coupon list (newest first) and counts
CREATE INDEX IF NOT EXISTS "coupons_merchant_id_created_at_idx" ON "coupons" USING btree ("merchant_id","created_at");--> statement-breakpoint
-- Latest coupon of one player
CREATE INDEX IF NOT EXISTS "coupons_player_id_created_at_idx" ON "coupons" USING btree ("player_id","created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "games_merchant_id_idx" ON "games" USING btree ("merchant_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "prizes_game_id_idx" ON "prizes" USING btree ("game_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ctas_merchant_id_idx" ON "ctas" USING btree ("merchant_id");
