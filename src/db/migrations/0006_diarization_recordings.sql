CREATE TYPE "public"."diarization_status" AS ENUM('uploading', 'processing', 'complete', 'failed');--> statement-breakpoint
CREATE TABLE "diarization_recording" (
	"meeting_id" uuid NOT NULL,
	"recording_id" uuid NOT NULL,
	"attempt_id" uuid NOT NULL,
	"provider_job_id" text,
	"status" "diarization_status" NOT NULL,
	"turns" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"speaker_names" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"checked_at" timestamp with time zone,
	"needs_cleanup" boolean DEFAULT false NOT NULL,
	CONSTRAINT "diarization_recording_meeting_id_recording_id_pk" PRIMARY KEY("meeting_id","recording_id"),
	CONSTRAINT "diarization_recording_provider_job_id_unique" UNIQUE("provider_job_id")
);
--> statement-breakpoint
ALTER TABLE "diarization_recording" ADD CONSTRAINT "diarization_recording_meeting_id_meeting_id_fk" FOREIGN KEY ("meeting_id") REFERENCES "public"."meeting"("id") ON DELETE cascade ON UPDATE no action;