ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT 'b4553619-d49e-4bac-bb3e-3be0b6b189ee';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT 'ddb69b39-98bd-4aee-8b38-9783770cba42';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT '4eff2ede-c29c-44eb-9632-4127e322e60d';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '2beb0378-16c7-4bbc-86b6-107c2bf1b11d';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT 'e35c73d2-84c2-4cb7-9715-d3d7622dd1d7';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT '7742d43e-9dec-4b28-8b12-836c27370bdc';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT '245cc84a-254f-484a-b2ae-a0df3c1948ea';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "created_at" SET NOT NULL;