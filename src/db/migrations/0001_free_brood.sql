CREATE TABLE "meeting" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"author_id" uuid
);
--> statement-breakpoint
CREATE TABLE "message" (
	"id" uuid PRIMARY KEY NOT NULL,
	"content" varchar(255) NOT NULL,
	"createdAt" timestamp,
	"meeting_id" uuid
);
