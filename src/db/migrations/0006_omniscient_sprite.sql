ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT 'f9975f0a-eb23-49fd-8ddc-21daeadfc35e';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT 'a43c0e4e-b962-49fe-b6ab-59dba1dc4fed';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT '41d68048-705b-4f49-81b0-2592653d47e8';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT 'd8e8693a-941e-4ea7-a58c-cb1fc6094982';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '6ce3695f-5dcd-4c1b-8446-1a612793081e';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT 'e1dc10a9-bf9f-43b7-9d38-85d3a13c8c37';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT '0611329d-2ccf-40be-853d-3b43a639e4e7';--> statement-breakpoint
ALTER TABLE "transcript" ADD COLUMN "created_at" timestamp DEFAULT now();