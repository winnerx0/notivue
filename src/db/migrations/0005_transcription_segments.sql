CREATE TABLE "transcription_segment" (
	"meeting_id" uuid NOT NULL,
	"segment_id" uuid NOT NULL,
	"content" text NOT NULL,
	CONSTRAINT "transcription_segment_meeting_id_segment_id_pk" PRIMARY KEY("meeting_id","segment_id")
);
--> statement-breakpoint
ALTER TABLE "transcription_segment" ADD CONSTRAINT "transcription_segment_meeting_id_meeting_id_fk" FOREIGN KEY ("meeting_id") REFERENCES "public"."meeting"("id") ON DELETE cascade ON UPDATE no action;