ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT 'ad76088e-e39c-4c03-b4e3-ae421179ad44';--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT 'f030eb9b-6e68-4a53-84f8-98d8ad3407d1';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT 'c576f4e8-c8a2-4d09-b9b4-a930d82e1676';--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT '10d1ce1c-dd4c-4f80-9289-828be33397ef';--> statement-breakpoint
ALTER TABLE "meeting" ALTER COLUMN "id" SET DEFAULT '10bba63e-12f6-4b13-abf3-02811198d85b';--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "id" SET DEFAULT 'b38062e0-4978-4459-a75f-e069026c7ced';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "id" SET DEFAULT 'c7b0d1e9-4a56-4466-a561-e761ce94adf4';--> statement-breakpoint
ALTER TABLE "transcript" ALTER COLUMN "content" SET DATA TYPE text;