import { pgTable, uuid, varchar, text, timestamp, unique, boolean, foreignKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const transcript = pgTable("transcript", {
	id: uuid().default(sql`'34d68b41-acb0-4540-bba7-6f8004d8a1ba'`).primaryKey().notNull(),
	content: varchar().notNull(),
	meetingId: uuid(),
});

export const verification = pgTable("verification", {
	id: text().default('731dc73a-d23d-42bb-b757-7c9acb42f3bc').primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }),
	updatedAt: timestamp("updated_at", { mode: 'string' }),
});

export const user = pgTable("user", {
	id: text().default('a1db9272-1b19-4efe-a656-dd365da908bc').primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean("email_verified").notNull(),
	image: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
}, (table) => [
	unique("user_email_unique").on(table.email),
]);

export const account = pgTable("account", {
	id: text().default('1e5707ad-cba7-4bfc-8bec-109db9a9815e').primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at", { mode: 'string' }),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const session = pgTable("session", {
	id: text().default('80212f20-6ca7-4277-8a84-60fc4dfc7c01').primaryKey().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("session_token_unique").on(table.token),
]);

export const meeting = pgTable("meeting", {
	id: uuid().primaryKey().notNull(),
	name: varchar({ length: 255 }).notNull(),
	authorId: uuid("author_id"),
});

export const message = pgTable("message", {
	id: uuid().primaryKey().notNull(),
	content: varchar({ length: 255 }).notNull(),
	createdAt: timestamp({ mode: 'string' }),
	meetingId: uuid("meeting_id"),
});
