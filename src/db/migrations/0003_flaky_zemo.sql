ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT '13a546cb-67de-4f43-9735-7a5037ba0e3a';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT '49ddc56e-7223-4fd0-a950-18619609bbb8';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT '80356fc5-9822-41dc-ae8a-2afbebc2ac1c';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '780203f1-24e5-4c28-8105-4f378bcf588b';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '7334f08e-76c2-4e0a-8fe6-cc59022d58c3';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "author_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT 'a5400296-217c-49d3-b332-d6df0954304e';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "meeting_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT 'b0c13dd2-c3a1-41b5-a244-2059958a4c7e';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "meetingId" SET NOT NULL;