ALTER TABLE "account" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT 'd394e129-fdcc-4809-8c93-5755dc361fc6';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" DROP DEFAULT;