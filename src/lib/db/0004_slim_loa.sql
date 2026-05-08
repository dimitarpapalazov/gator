ALTER TABLE "feeds" DROP CONSTRAINT "feeds_userId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "feeds" DROP COLUMN "userId";