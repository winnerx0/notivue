ALTER TABLE "meeting" RENAME COLUMN "transcriptId" TO "transcript_id";--> statement-breakpoint
ALTER TABLE "transcript" RENAME COLUMN "meetingId" TO "meeting_id";--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT '7adc85cd-8273-4903-a1cf-a339454371eb';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT '65ab8294-aa22-47fb-bec8-2c791ad1c634';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT 'c19eb57e-4248-4bc9-ad72-35b3e9d2f381';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '40f9bc81-05c5-4c48-8687-2d7dee2f0055';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '1a2e7b6d-eda8-4811-8248-2bc4bf4a0e36';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT 'ccc63d4c-d9c0-409f-b9fb-f5640301d020';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT '5104a51b-70c0-4d0e-b56b-f1c0af0ba313';--> statement-breakpoint
ALTER TABLE "transcript" ADD CONSTRAINT "transcript_meeting_id_unique" UNIQUE("meeting_id");