import { randomUUID } from "crypto";
import { relations, type InferSelectModel } from "drizzle-orm";
import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { id } from "zod/v4/locales";
import { user } from "./auth";

export const meeting = pgTable("meeting", {
  id: uuid("id").primaryKey().default(randomUUID()),
  name: varchar("name", { length: 255 }).notNull(),
  userId: uuid("author_id").notNull(),
  transcriptId: uuid("transcript_id"),
});

export const message = pgTable("message", {
  id: uuid("id").primaryKey().default(randomUUID()),
  content: varchar("content", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").$default(() => new Date()),
  meetingId: uuid("meeting_id").notNull(),
});

export const transcript = pgTable("transcript", {
  id: uuid("id").primaryKey().default(randomUUID()),
  content: text("content").notNull(),
  meetingId: uuid("meeting_id").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const meetingRelation = relations(meeting, ({ one, many }) => ({
  user: one(user, { fields: [meeting.userId], references: [user.id] }),
  messages: many(message),
  transcript: one(transcript, {
    fields: [meeting.transcriptId],
    references: [transcript.id],
  }),
}));

export const transcriptRelation = relations(transcript, ({ one }) => ({
  meeting: one(meeting, {
    fields: [transcript.meetingId],
    references: [meeting.id],
  }),
}));

export const messageRelation = relations(message, ({ one, many }) => ({
  meeting: one(meeting, {
    fields: [message.meetingId],
    references: [meeting.id],
  }),
}));

export type Meeting = InferSelectModel<typeof meeting>;

export type Message = InferSelectModel<typeof message>;

export type Transcript = InferSelectModel<typeof transcript>;
