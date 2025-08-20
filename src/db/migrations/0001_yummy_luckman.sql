ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT 'cd1bcb6d-bae9-4c98-955d-3306b837075b';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "meeting_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "transcript" ADD CONSTRAINT "transcript_meeting_id_unique" UNIQUE("meeting_id");