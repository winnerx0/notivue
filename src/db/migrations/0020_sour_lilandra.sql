ALTER TABLE "message" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT 'e4879408-a4a8-48ac-a678-126d76d36ec6';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "created_at" SET DEFAULT now();