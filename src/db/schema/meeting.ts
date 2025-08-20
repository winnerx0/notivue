import { randomUUID } from "crypto";
import { relations, type InferSelectModel } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const roleEnum = pgEnum("message_role", ["user", "ai"]);

export const meeting = pgTable("meeting", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: varchar("name", { length: 255 }).notNull(),
  userId: uuid("author_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const message = pgTable("message", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  role: roleEnum("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  meetingId: uuid("meeting_id")
    .notNull()
    .references(() => meeting.id, { onDelete: "cascade" }),
});

export const transcript = pgTable("transcript", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  meetingId: uuid("meeting_id").notNull().unique().references(() => meeting.id, {
    onDelete: "cascade",
  }),
});

export type Meeting = InferSelectModel<typeof meeting>;

export type Message = InferSelectModel<typeof message>;

export type Transcript = InferSelectModel<typeof transcript>;
