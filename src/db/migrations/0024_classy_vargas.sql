ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT 'a1bd5917-60b1-4544-b407-b4a91226c14b';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "created_at" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "created_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "created_at" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "created_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "created_at" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "created_at" SET DEFAULT now();