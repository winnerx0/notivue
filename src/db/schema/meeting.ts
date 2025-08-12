import { randomUUID } from "crypto";
import { relations, type InferSelectModel } from "drizzle-orm";
import { pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { id } from "zod/v4/locales";
import { user } from "./auth";

export const meeting = pgTable("meeting", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: varchar("name", { length: 255 }).notNull(),
  userId: uuid("author_id"),
});

export const message = pgTable("message", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  content: varchar("content", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").$default(() => new Date()),

  meetingId: uuid("meeting_id"),
});

export const meetingRelation = relations(meeting, ({ one, many }) => ({
  user: one(user, { fields: [meeting.userId], references: [user.id] }),
  messages: many(message),
}));

export const messageRelation = relations(message, ({ one, many }) => ({
  meeting: one(meeting, {
    fields: [message.meetingId],
    references: [meeting.id],
  }),
}));

export type Meeting = InferSelectModel<typeof meeting>

export type Messagee = InferSelectModel<typeof message>;