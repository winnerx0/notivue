ALTER TABLE "message" RENAME COLUMN "type" TO "role";--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT '45380e69-5580-41cc-bf07-ef38afeb7203';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT 'a2461a34-b081-4574-af81-923f67fd8374';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT '84c967ed-9cfd-48e0-a954-ce4a72fb2130';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '821a63ad-256f-43a7-8577-46c6cb6e9dca';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT 'b9a33708-15f7-4630-8421-3b25aec12795';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT 'e0170a02-d768-4e7b-ad34-a26dc7c71545';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT '26c0f25e-4194-4f43-9ef6-82a81fadae4f';