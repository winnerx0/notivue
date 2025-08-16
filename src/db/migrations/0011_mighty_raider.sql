CREATE TYPE "public"."type" AS ENUM('user', 'ai');--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT 'db24bbfe-2311-4f62-8d9a-0f1464cbb750';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT 'a88b2c0b-c90b-4328-ba78-a9daeeeba1d0';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT '6de73207-c511-43ab-9f29-745fffa3828b';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '9a8aed8b-4ea0-4451-96d1-e1204e9f8ebf';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '124a0904-306c-472d-a98c-ec49779228e1';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT '904051ef-843d-4722-8f10-09359fe1043c';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT 'b3dc6c6b-b08c-41d4-9e1f-dd196583049e';--> statement-breakpoint
ALTER TABLE "message" ADD COLUMN "type" "type" NOT NULL;