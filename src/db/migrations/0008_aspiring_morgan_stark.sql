ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT '3b4666ef-ea29-4007-99a6-f323b6271e23';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT '608db6c8-7802-4547-8fe5-aed008384e19';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT 'be5417aa-913f-47cb-a725-38598146f15b';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '085e8f7c-8f3f-43cb-9328-2a79d707817d';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '86ece9bb-01b3-44e6-9ad6-b1160cf0dc4a';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT '7bc8981b-ccf6-4a09-8fa3-83c198cef548';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT '8d506fc0-35ad-4e17-8bc1-016a31fc2932';--> statement-breakpoint
ALTER TABLE "meeting" DROP COLUMN "transcript_id";