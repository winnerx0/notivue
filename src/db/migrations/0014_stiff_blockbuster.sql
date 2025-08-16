ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT 'f6bbd925-624f-4306-8d99-19e503b8a92f';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT '0584c7fd-3208-413e-a4e6-9263540ababd';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT '63f4153e-096d-4eb8-bf30-1bce6caa0f26';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT 'e2028602-e014-4089-b0d9-ac690b087a86';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '94509374-e533-40d9-81ba-544374836381';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT '6242169d-fd61-4a3b-aa01-80f6214c71fc';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "createdAt" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT '7d3a96e4-0b7d-47ef-b9f2-e95c7192fea7';